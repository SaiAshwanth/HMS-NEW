import { create } from 'zustand';
import { pharmacyService } from '../services/pharmacyService';
import { getMedicineById as findMedicine } from '../data/medicines';

const ADD_TYPES = new Set(['Stock Received', 'Manual Addition', 'Returned']);
const REMOVE_TYPES = new Set(['Dispensed', 'Damaged', 'Expired', 'Lost']);

let poCounter = 1045;
let retCounter = 3007;
let trCounter = 501;

function pickFefoBatch(medicine) {
  const usable = medicine.batches.filter((b) => b.quantity > 0);
  if (!usable.length) return null;
  return usable.reduce((earliest, b) => (b.expiryDate < earliest.expiryDate ? b : earliest), usable[0]);
}

function nextId() {
  return Math.random().toString(36).slice(2, 9);
}

export const usePharmacyStore = create((set, get) => ({
  medicines: pharmacyService.getMedicines(),
  prescriptions: pharmacyService.getPrescriptions(),
  suppliers: pharmacyService.getSuppliers(),
  purchaseOrders: pharmacyService.getPurchaseOrders(),
  activity: pharmacyService.getActivity(),
  patients: pharmacyService.getPatients(),
  returns: pharmacyService.getReturns(),
  documents: pharmacyService.getDocuments(),
  notifications: pharmacyService.getNotifications(),
  transfers: pharmacyService.getTransfers(),
  reviewedAlertKeys: new Set(),
  isLoading: true,

  finishLoading: () => set({ isLoading: false }),

  logActivity: (type, message) =>
    set((state) => ({
      activity: [{ id: `ACT-${nextId()}`, type, message, timestamp: new Date().toISOString() }, ...state.activity],
    })),

  // ---- Prescriptions -----------------------------------------------------
  setPrescriptionStatus: (id, status) =>
    set((state) => ({
      prescriptions: state.prescriptions.map((rx) => (rx.id === id ? { ...rx, status } : rx)),
    })),

  dispensePrescription: (prescriptionId, lines) => {
    const state = get();
    const rx = state.prescriptions.find((p) => p.id === prescriptionId);
    if (!rx) return { ok: false, message: 'Prescription not found.' };

    const medicines = state.medicines.map((m) => ({ ...m, batches: m.batches.map((b) => ({ ...b })), movements: [...m.movements] }));
    const today = new Date().toISOString();

    for (const line of lines) {
      const medicine = medicines.find((m) => m.id === line.medicineId);
      const batch = medicine?.batches.find((b) => b.batchNumber === line.batchNumber);
      if (!medicine || !batch || line.quantity <= 0) continue;
      const dispenseQty = Math.min(line.quantity, batch.quantity);
      batch.quantity -= dispenseQty;
      medicine.movements = [{ date: today, type: 'Dispensed', qty: -dispenseQty, batch: line.batchNumber, note: `${prescriptionId} dispensed` }, ...medicine.movements];
    }

    // Include earlier partial dispenses of this prescription, so dispensing the
    // balance later correctly completes it.
    const patient = state.patients.find((p) => p.id === rx.patientId);
    const previously = (patient?.dispensingHistory || []).filter((h) => h.rxId === prescriptionId && h.qty > 0).reduce((sum, h) => sum + h.qty, 0);
    const allRequired = rx.medicines.reduce((sum, m) => sum + m.quantity, 0);
    const allDispensed = previously + lines.reduce((sum, l) => sum + l.quantity, 0);
    const newStatus = allDispensed >= allRequired ? 'Dispensed' : 'Partially Dispensed';

    const patients = state.patients.map((p) => {
      if (p.id !== rx.patientId) return p;
      const entries = lines.map((l) => ({ date: today, medicine: l.name, qty: l.quantity, rxId: prescriptionId }));
      return { ...p, dispensingHistory: [...entries, ...p.dispensingHistory] };
    });

    set({
      medicines,
      patients,
      prescriptions: state.prescriptions.map((p) => (p.id === prescriptionId ? { ...p, status: newStatus } : p)),
    });
    get().logActivity('dispensed', `Dispensed ${prescriptionId} (${lines.map((l) => l.name).join(', ')}) for ${rx.patientName}`);
    return { ok: true, message: `Prescription ${prescriptionId} dispensed successfully.` };
  },

  // ---- Inventory ----------------------------------------------------------
  adjustStock: ({ medicineId, batchNumber, type, quantity, reason, notes }) => {
    const state = get();
    const medicine = state.medicines.find((m) => m.id === medicineId);
    const batch = medicine?.batches.find((b) => b.batchNumber === batchNumber);
    if (!medicine || !batch) return { ok: false, message: 'Select a medicine and batch.' };

    const isRemoval = REMOVE_TYPES.has(type) || (type === 'Correction' && quantity < 0);
    if (isRemoval && !reason?.trim()) {
      return { ok: false, message: 'A reason is required for negative stock adjustments.' };
    }

    if (!Number.isInteger(quantity) || quantity === 0 || (type !== 'Correction' && quantity < 0)) {
      return { ok: false, message: 'Enter a whole-number quantity greater than zero.' };
    }
    const delta = type === 'Correction' ? quantity : ADD_TYPES.has(type) ? Math.abs(quantity) : -Math.abs(quantity);
    const nextQty = batch.quantity + delta;
    // Never silently clamp: removing more than the batch holds would make the
    // movement log disagree with the actual stock.
    if (nextQty < 0) {
      return { ok: false, message: `Batch ${batchNumber} has only ${batch.quantity} units — cannot remove ${Math.abs(delta)}.` };
    }
    const today = new Date().toISOString();

    const medicines = state.medicines.map((m) => {
      if (m.id !== medicineId) return m;
      return {
        ...m,
        batches: m.batches.map((b) => (b.batchNumber === batchNumber ? { ...b, quantity: nextQty } : b)),
        movements: [{ date: today, type: type === 'Correction' ? 'Adjusted' : type, qty: delta, batch: batchNumber, note: reason || notes || 'Manual stock adjustment' }, ...m.movements],
      };
    });

    set({ medicines });
    get().logActivity('stock_adjusted', `Stock adjusted for ${medicine.name} (batch ${batchNumber}) — ${delta > 0 ? '+' : ''}${delta} units, ${type}`);
    return { ok: true, message: 'Stock updated successfully.' };
  },

  updateMedicineDetails: (medicineId, patch) => {
    set((state) => ({ medicines: state.medicines.map((m) => (m.id === medicineId ? { ...m, ...patch } : m)) }));
    return { ok: true, message: 'Medicine details updated.' };
  },

  // ---- Purchase orders ------------------------------------------------------
  createPurchaseOrder: ({ supplierName, expectedDelivery, priority, items, notes }) => {
    poCounter += 1;
    const id = `PO-${poCounter}`;
    const order = {
      id,
      supplierName,
      orderDate: new Date().toISOString().slice(0, 10),
      expectedDelivery,
      priority,
      notes: notes || '',
      status: 'Pending Approval',
      items,
      totalAmount: items.reduce((sum, i) => sum + i.quantity * i.unitCost, 0),
    };
    set((state) => ({ purchaseOrders: [order, ...state.purchaseOrders] }));
    get().logActivity('po_created', `Purchase order ${id} created for ${supplierName}`);
    return { ok: true, message: `Purchase order ${id} created.`, id };
  },

  setPurchaseOrderStatus: (id, status) => {
    set((state) => ({ purchaseOrders: state.purchaseOrders.map((po) => (po.id === id ? { ...po, status } : po)) }));
    get().logActivity('po_created', `${id} marked as ${status}`);
  },

  // ---- Goods received -----------------------------------------------------
  // Adds a new batch per received line, marks how much of each PO item has
  // arrived so far, and promotes the PO to Partially Received / Received.
  receiveGoods: ({ poId, lines }) => {
    const state = get();
    const po = state.purchaseOrders.find((p) => p.id === poId);
    if (!po) return { ok: false, message: 'Purchase order not found.' };

    const today = new Date().toISOString();
    const medicines = state.medicines.map((m) => ({ ...m, batches: [...m.batches], movements: [...m.movements] }));

    for (const line of lines) {
      if (!line.quantity || line.quantity <= 0) continue;
      const medicine = medicines.find((m) => m.id === line.medicineId);
      if (!medicine) continue;
      medicine.batches = [
        ...medicine.batches,
        { batchNumber: line.batchNumber, mfgDate: today.slice(0, 10), expiryDate: line.expiryDate, quantity: line.quantity, purchasePrice: line.purchasePrice || 0, supplier: po.supplierName },
      ];
      medicine.movements = [{ date: today, type: 'Received', qty: line.quantity, batch: line.batchNumber, note: `${poId} received — batch ${line.batchNumber}` }, ...medicine.movements];
    }

    const items = po.items.map((item) => {
      const line = lines.find((l) => l.medicineName === item.medicineName);
      if (!line) return item;
      const receivedQty = Math.min(item.quantity, (item.receivedQty || 0) + line.quantity);
      return { ...item, receivedQty };
    });
    const fullyReceived = items.every((i) => (i.receivedQty || 0) >= i.quantity);
    const anyReceived = items.some((i) => (i.receivedQty || 0) > 0);
    const status = fullyReceived ? 'Received' : anyReceived ? 'Partially Received' : po.status;

    set({
      medicines,
      purchaseOrders: state.purchaseOrders.map((p) => (p.id === poId ? { ...p, items, status } : p)),
    });
    get().logActivity('received', `Goods received against ${poId} — ${lines.length} item${lines.length === 1 ? '' : 's'} added to stock`);
    return { ok: true, message: `Stock received against ${poId}.` };
  },

  // ---- Returns ----------------------------------------------------------
  createReturn: ({ type, medicineName, batchNumber, source, quantity, reason }) => {
    retCounter += 1;
    const id = `RET-${retCounter}`;
    const entry = { id, type, medicineName, batchNumber, source, quantity, reason, date: new Date().toISOString().slice(0, 10), status: 'Pending' };
    set((state) => ({ returns: [entry, ...state.returns] }));
    get().logActivity('returned', `Return ${id} logged for ${medicineName} (${quantity} units)`);
    return { ok: true, message: `Return ${id} recorded.` };
  },

  setReturnStatus: (id, status) => {
    const state = get();
    const ret = state.returns.find((r) => r.id === id);
    if (!ret) return;

    let medicines = state.medicines;
    if (status === 'Restocked') {
      const medicine = state.medicines.find((m) => m.name === ret.medicineName);
      const batch = medicine?.batches.find((b) => b.batchNumber === ret.batchNumber);
      if (medicine && batch) {
        medicines = state.medicines.map((m) =>
          m.id !== medicine.id
            ? m
            : {
                ...m,
                batches: m.batches.map((b) => (b.batchNumber === ret.batchNumber ? { ...b, quantity: b.quantity + ret.quantity } : b)),
                movements: [{ date: new Date().toISOString(), type: 'Returned', qty: ret.quantity, batch: ret.batchNumber, note: `${id} restocked` }, ...m.movements],
              }
        );
      }
    }

    set({ medicines, returns: state.returns.map((r) => (r.id === id ? { ...r, status } : r)) });
    get().logActivity('returned', `${id} marked as ${status}`);
  },

  // ---- Medicine transfers ---------------------------------------------------
  createTransfer: ({ medicineId, medicineName, quantity, toDepartment, notes }) => {
    trCounter += 1;
    const id = `TR-${trCounter}`;
    const entry = { id, medicineId, medicineName, quantity, toDepartment, notes: notes || '', status: 'Requested', date: new Date().toISOString().slice(0, 10) };
    set((state) => ({ transfers: [entry, ...state.transfers] }));
    get().logActivity('transfer', `Transfer ${id} requested — ${medicineName} × ${quantity} to ${toDepartment}`);
    return { ok: true, message: `Transfer ${id} requested.` };
  },

  setTransferStatus: (id, status) => {
    const state = get();
    const tr = state.transfers.find((t) => t.id === id);
    if (!tr) return { ok: false, message: 'Transfer not found.' };

    let medicines = state.medicines;
    if (status === 'Dispatched') {
      const medicine = state.medicines.find((m) => m.id === tr.medicineId);
      const batch = medicine ? pickFefoBatch(medicine) : null;
      if (!batch || batch.quantity < tr.quantity) {
        return { ok: false, message: 'Insufficient stock to dispatch this transfer.' };
      }
      medicines = state.medicines.map((m) =>
        m.id !== tr.medicineId
          ? m
          : {
              ...m,
              batches: m.batches.map((b) => (b.batchNumber === batch.batchNumber ? { ...b, quantity: b.quantity - tr.quantity } : b)),
              movements: [{ date: new Date().toISOString(), type: 'Transfer', qty: -tr.quantity, batch: batch.batchNumber, note: `${id} dispatched to ${tr.toDepartment}` }, ...m.movements],
            }
      );
    }

    set({ medicines, transfers: state.transfers.map((t) => (t.id === id ? { ...t, status } : t)) });
    get().logActivity('transfer', `${id} marked as ${status}`);
    return { ok: true, message: `Transfer ${id} marked as ${status}.` };
  },

  // ---- Alerts / notifications --------------------------------------------
  markAlertReviewed: (key) =>
    set((state) => {
      const next = new Set(state.reviewedAlertKeys);
      next.add(key);
      return { reviewedAlertKeys: next };
    }),

  markNotificationRead: (id) =>
    set((state) => ({ notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),

  markAllNotificationsRead: () =>
    set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) })),
}));

export { findMedicine };
