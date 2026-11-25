import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { pharmacyService } from '../services/pharmacyService';
import { getUserDisplayName } from '../../../utils/format.jsx';

// Adjust Stock: which way each type moves a batch. 'Returned' = sent back from hospital stock
// to the supplier, so it REMOVES stock. Shared with the Adjust Stock form so the preview, the
// review screen and the saved quantity always use the same calculation.
const ADD_TYPES = new Set(['Stock Received', 'Manual Addition']);
export const adjustmentDelta = (type, quantity) =>
  type === 'Correction' ? quantity : ADD_TYPES.has(type) ? Math.abs(quantity) : -Math.abs(quantity);
// How each adjustment is written to the movement history ('Returned' counts as a supplier return in Reports).
const MOVEMENT_TYPE = { Correction: 'Adjusted', Returned: 'Supplier Return' };

function nextId() {
  return Math.random().toString(36).slice(2, 9);
}

// Next number for ids like PO-1046 / RET-3008, derived from existing records so ids
// stay unique after a reload (module-level counters would restart and collide).
const nextNumber = (records, floor) => Math.max(floor, ...records.map((r) => Number(String(r.id).replace(/\D/g, '')) || 0)) + 1;

// Who is logged in, for the audit trail: the real profile name once loaded, else the login user.
const profileName = (p) => (p ? `${p.firstName} ${p.lastName}`.trim() : '');
let actorFromProfile = '';
const currentActor = () => {
  if (actorFromProfile) return actorFromProfile;
  try {
    return getUserDisplayName(JSON.parse(sessionStorage.getItem('authUser') || 'null'));
  } catch {
    return 'User';
  }
};

// Mock dataset the store starts from (and returns to on "Reset demo data").
const seedData = () => ({
  medicines: pharmacyService.getMedicines(),
  prescriptions: pharmacyService.getPrescriptions(),
  suppliers: pharmacyService.getSuppliers(),
  purchaseOrders: pharmacyService.getPurchaseOrders(),
  activity: pharmacyService.getActivity(),
  patients: pharmacyService.getPatients(),
  returns: pharmacyService.getReturns(),
  readNotificationKeys: [],
});

// The data that is saved in the browser. UI-only state (isLoading) is not.
const PERSISTED_KEYS = ['medicines', 'prescriptions', 'suppliers', 'purchaseOrders', 'activity', 'patients', 'returns', 'readNotificationKeys'];

// localStorage can be full, blocked or missing (private mode): never let that break the app.
const safeLocalStorage = {
  getItem: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  setItem: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage full or blocked — keep working in memory */ } },
  removeItem: (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

export const usePharmacyStore = create(persist((set, get) => ({
  ...seedData(),
  isLoading: true,
  // Logged-in pharmacist's profile from the backend. Session only — never saved in the browser.
  // profileStatus: 'idle' | 'loading' | 'ready' | 'missing' (no profile yet) | 'error' | 'expired' (token rejected)
  profile: null,
  profileStatus: 'idle',

  loadProfile: async () => {
    set({ profileStatus: 'loading' });
    try {
      const profile = await pharmacyService.getMyProfile();
      actorFromProfile = profileName(profile);
      set({ profile, profileStatus: profile ? 'ready' : 'missing' });
    } catch (error) {
      actorFromProfile = '';
      set({ profile: null, profileStatus: error.response?.status === 401 ? 'expired' : 'error' });
    }
  },

  updateProfile: async (payload) => {
    const res = await pharmacyService.updateMyProfile(payload);
    await get().loadProfile();
    return res;
  },

  clearProfile: () => { actorFromProfile = ''; set({ profile: null, profileStatus: 'idle' }); },

  finishLoading: () => set({ isLoading: false }),

  resetDemoData: () => set(seedData()),

  logActivity: (type, message) =>
    set((state) => ({
      activity: [{ id: `ACT-${nextId()}`, type, message, by: currentActor(), timestamp: new Date().toISOString() }, ...state.activity],
    })),

  // ---- Prescriptions -----------------------------------------------------
  // Hold / resume / review (and their Undo) all land in the audit log.
  setPrescriptionStatus: (id, status) => {
    set((state) => ({
      prescriptions: state.prescriptions.map((rx) => (rx.id === id ? { ...rx, status } : rx)),
    }));
    get().logActivity('prescription_status', `Prescription ${id} marked as ${status}`);
  },
  // Pharmacist can raise / lower priority from the list; logged like a status change.
  setPrescriptionPriority: (id, priority) => {
    set((state) => ({
      prescriptions: state.prescriptions.map((rx) => (rx.id === id ? { ...rx, priority } : rx)),
    }));
    get().logActivity('prescription_status', `Prescription ${id} priority set to ${priority}`);
  },

  dispensePrescription: (prescriptionId, lines) => {
    const state = get();
    const rx = state.prescriptions.find((p) => p.id === prescriptionId);
    if (!rx) return { ok: false, message: 'Prescription not found.' };
    if (['Dispensed', 'Cancelled', 'On Hold'].includes(rx.status)) return { ok: false, message: `Prescription ${prescriptionId} is ${rx.status.toLowerCase()} and can't be dispensed.` };

    const medicines = state.medicines.map((m) => ({ ...m, batches: m.batches.map((b) => ({ ...b })), movements: [...m.movements] }));
    const today = new Date().toISOString();

    // What was actually dispensed per line (a batch can hold less than requested).
    const done = [];
    for (const line of lines) {
      const medicine = medicines.find((m) => m.id === line.medicineId);
      const batch = medicine?.batches.find((b) => b.batchNumber === line.batchNumber);
      if (!medicine || !batch || line.quantity <= 0) continue;
      const dispenseQty = Math.min(line.quantity, batch.quantity);
      if (dispenseQty <= 0) continue;
      batch.quantity -= dispenseQty;
      medicine.movements = [{ date: today, type: 'Dispensed', qty: -dispenseQty, batch: line.batchNumber, rxId: prescriptionId, note: `${prescriptionId} dispensed` }, ...medicine.movements];
      done.push({ name: line.name, qty: dispenseQty });
    }
    if (!done.length) return { ok: false, message: 'Nothing could be dispensed — check stock and quantities.' };

    // Complete only when EVERY prescribed medicine has reached its quantity, counting
    // earlier partial dispenses. (Comparing one grand total let extra units of one
    // medicine hide a shortfall on another.)
    const patient = state.patients.find((p) => p.id === rx.patientId);
    const history = (patient?.dispensingHistory || []).filter((h) => h.rxId === prescriptionId && h.qty > 0);
    const given = (name) => [...history, ...done.map((d) => ({ medicine: d.name, qty: d.qty }))].filter((h) => h.medicine === name).reduce((sum, h) => sum + h.qty, 0);
    const newStatus = rx.medicines.every((m) => given(m.name) >= m.quantity) ? 'Dispensed' : 'Partially Dispensed';

    const patients = state.patients.map((p) => {
      if (p.id !== rx.patientId) return p;
      const entries = done.map((d) => ({ date: today, medicine: d.name, qty: d.qty, rxId: prescriptionId }));
      return { ...p, dispensingHistory: [...entries, ...p.dispensingHistory] };
    });

    set({
      medicines,
      patients,
      prescriptions: state.prescriptions.map((p) => (p.id === prescriptionId ? { ...p, status: newStatus } : p)),
    });
    get().logActivity('dispensed', `Dispensed ${prescriptionId} (${done.map((d) => d.name).join(', ')}) for ${rx.patientName}`);
    return { ok: true, status: newStatus, dispensed: done, message: newStatus === 'Dispensed' ? `Prescription ${prescriptionId} dispensed successfully.` : `Prescription ${prescriptionId} partially dispensed — the balance stays pending.` };
  },

  // ---- Inventory ----------------------------------------------------------
  adjustStock: ({ medicineId, batchNumber, type, quantity, reason, notes }) => {
    const state = get();
    const medicine = state.medicines.find((m) => m.id === medicineId);
    const batch = medicine?.batches.find((b) => b.batchNumber === batchNumber);
    if (!medicine || !batch) return { ok: false, message: 'Select a medicine and batch.' };

    const isRemoval = adjustmentDelta(type, quantity) < 0;
    if (isRemoval && !reason?.trim()) {
      return { ok: false, message: 'A reason is required for negative stock adjustments.' };
    }

    if (!Number.isInteger(quantity) || quantity === 0 || (type !== 'Correction' && quantity < 0)) {
      return { ok: false, message: 'Enter a whole-number quantity greater than zero.' };
    }
    const delta = adjustmentDelta(type, quantity);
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
        movements: [{ date: today, type: MOVEMENT_TYPE[type] || type, qty: delta, batch: batchNumber, note: reason || notes || 'Manual stock adjustment' }, ...m.movements],
      };
    });

    set({ medicines });
    get().logActivity('stock_adjusted', `Stock adjusted for ${medicine.name} (batch ${batchNumber}) — ${delta > 0 ? '+' : ''}${delta} units, ${type}`);
    return { ok: true, message: 'Stock updated successfully.' };
  },

  // Creates a new medicine master record with its opening batch (if openingStock > 0).
  // Existing medicines never get a duplicate record — new stock for them arrives as a
  // new batch via receiveGoods (Purchase Orders → Goods Received).
  addMedicine: ({ name, genericName, strength, form, category, unit, dispensingRule, packSize, packUnit, openingStock = 0, batchNumber, expiryDate, supplier, location, reorderLevel, purchasePrice, unitPrice }) => {
    const state = get();
    const norm = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!norm(name)) return { ok: false, message: 'Medicine name is required.' };
    // Whitespace-insensitive, so "Paracetamol 500 mg" can't duplicate "Paracetamol 500mg".
    const compact = (v) => norm(v).replace(/\s/g, '');
    if (state.medicines.some((m) => compact(m.name) === compact(name))) {
      return { ok: false, message: `${name} is already in inventory — receive new stock for it through Purchase Orders → Goods Received.` };
    }

    const stock = Number(openingStock) || 0;
    if (stock < 0 || !Number.isInteger(stock)) {
      return { ok: false, message: 'Opening stock must be a non-negative whole number.' };
    }

    // Only validate batchNumber if stock is being added immediately
    if (stock > 0) {
      if (!batchNumber || !batchNumber.trim()) {
        return { ok: false, message: 'Batch number is required when adding opening stock.' };
      }
      if (state.medicines.some((m) => m.batches.some((b) => norm(b.batchNumber) === norm(batchNumber)))) {
        return { ok: false, message: `Batch ${batchNumber} already exists.` };
      }
    }

    const isPack = String(dispensingRule || '').toLowerCase() === 'pack';
    if (stock > 0 && isPack && (!Number.isInteger(packSize) || packSize < 2 || stock % packSize !== 0)) {
      return { ok: false, message: 'Pack-only stock must be a whole number of packs.' };
    }

    const nextNum = Math.max(0, ...state.medicines.map((m) => Number(String(m.id).replace(/\D/g, '')) || 0)) + 1;
    const id = `MED-${String(nextNum).padStart(3, '0')}`;
    const today = new Date().toISOString();

    const batches = stock > 0 && batchNumber ? [
      { batchNumber: batchNumber.trim(), expiryDate: expiryDate || '', quantity: stock, purchasePrice: purchasePrice || 0, supplier: supplier || '' }
    ] : [];

    const movements = stock > 0 && batchNumber ? [
      // Its own type: opening stock is not a purchase, so Reports must not count it as spending.
      { date: today, type: 'Opening Stock', qty: stock, batch: batchNumber.trim(), note: `Opening stock — batch ${batchNumber.trim()}` }
    ] : [];

    const medicine = {
      id,
      name: name.trim(),
      genericName: (genericName || name).trim(),
      category: category || 'Uncategorised',
      strength: strength || '',
      form: form || 'Tablet',
      manufacturer: supplier || '',
      supplier: supplier || '',
      location: (location || 'Main Storage').trim(),
      unit: unit || form || 'Tablet',
      ...(isPack ? { dispensingRule: 'pack', packSize, packUnit } : {}),
      reorderLevel: Number(reorderLevel) || 0,
      unitPrice: Number(unitPrice) || 0,
      // Buying price per unit — known even before any stock arrives, so purchase orders can prefill it.
      purchasePrice: Number(purchasePrice) || 0,
      batches,
      movements,
    };

    set({ medicines: [...state.medicines, medicine] });
    if (stock > 0 && batches.length > 0) {
      get().logActivity('received', `New medicine ${medicine.name} added — opening stock ${stock} ${unit} (batch ${batches[0].batchNumber})`);
    } else {
      get().logActivity('stock_adjusted', `New medicine ${medicine.name} registered (catalog entry, 0 stock)`);
    }
    return { ok: true, message: `${medicine.name} added to inventory.`, id };
  },

  updateMedicineDetails: (medicineId, patch) => {
    const medicine = get().medicines.find((m) => m.id === medicineId);
    if (!medicine) return { ok: false, message: 'Medicine not found.' };
    set((state) => ({ medicines: state.medicines.map((m) => (m.id === medicineId ? { ...m, ...patch } : m)) }));
    get().logActivity('stock_adjusted', `Details updated for ${medicine.name}`);
    return { ok: true, message: 'Medicine details updated.' };
  },

  // ---- Purchase orders ------------------------------------------------------
  createPurchaseOrder: ({ supplierName, expectedDelivery, priority, items, notes }) => {
    const id = `PO-${nextNumber(get().purchaseOrders, 1045)}`;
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
  receiveGoods: ({ poId, lines: allLines }) => {
    const state = get();
    const po = state.purchaseOrders.find((p) => p.id === poId);
    if (!po) return { ok: false, message: 'Purchase order not found.' };
    if (!['Ordered', 'Partially Received'].includes(po.status)) return { ok: false, message: `${poId} is ${po.status} — only ordered purchase orders can be received.` };
    // Lines received as 0 (didn't arrive yet) are skipped; the order stays Partially Received.
    const lines = allLines.filter((l) => l.quantity > 0);
    if (!lines.length) return { ok: false, message: 'Enter a received quantity for at least one medicine.' };
    const norm = (v) => String(v || '').trim().toLowerCase();
    const seen = new Set();
    for (const l of lines) {
      const b = norm(l.batchNumber);
      if (!b) return { ok: false, message: `Enter the batch number for ${l.medicineName}.` };
      // Never add more stock than is still due on the order.
      const item = po.items.find((i) => i.medicineName === l.medicineName);
      const due = item ? item.quantity - (item.receivedQty || 0) : 0;
      if (!Number.isInteger(l.quantity) || l.quantity > due) return { ok: false, message: `${l.medicineName}: only ${due} still due on ${poId}.` };
      if (seen.has(b) || state.medicines.some((m) => m.batches.some((x) => norm(x.batchNumber) === b))) {
        return { ok: false, message: `Batch ${l.batchNumber} already exists — check the batch number on the box.` };
      }
      seen.add(b);
    }

    const today = new Date().toISOString();
    const medicines = state.medicines.map((m) => ({ ...m, batches: [...m.batches], movements: [...m.movements] }));

    for (const line of lines) {
      if (!line.quantity || line.quantity <= 0) continue;
      const medicine = medicines.find((m) => m.id === line.medicineId);
      if (!medicine) continue;
      medicine.batches = [
        ...medicine.batches,
        { batchNumber: line.batchNumber.trim(), expiryDate: line.expiryDate, quantity: line.quantity, purchasePrice: line.purchasePrice || 0, supplier: po.supplierName },
      ];
      // Latest price paid becomes the buying price used for the next order.
      if (line.purchasePrice > 0) medicine.purchasePrice = line.purchasePrice;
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
  // A supplier return physically leaves the pharmacy, so its units come off the batch
  // (otherwise inventory would still count stock that has been sent back).
  createReturn: ({ type, medicineId, medicineName, batchNumber, source, quantity, reason }) => {
    const state = get();
    const medicine = state.medicines.find((m) => m.id === medicineId);
    const batch = medicine?.batches.find((b) => b.batchNumber === batchNumber);
    if (!batch || !Number.isInteger(quantity) || quantity <= 0) return { ok: false, message: 'Select a batch and quantity to return.' };
    if (quantity > batch.quantity) return { ok: false, message: `Batch ${batchNumber} has only ${batch.quantity} units.` };
    const id = `RET-${nextNumber(state.returns, 3007)}`;
    const today = new Date().toISOString();
    const entry = { id, type, medicineName, batchNumber, source, quantity, reason, date: today.slice(0, 10), status: 'Pending' };
    set({
      returns: [entry, ...state.returns],
      medicines: state.medicines.map((m) => (m.id !== medicineId ? m : {
        ...m,
        batches: m.batches.map((b) => (b.batchNumber === batchNumber ? { ...b, quantity: b.quantity - quantity } : b)),
        movements: [{ date: today, type: 'Supplier Return', qty: -quantity, batch: batchNumber, note: `${id} returned to supplier` }, ...m.movements],
      })),
    });
    get().logActivity('returned', `Return ${id} — ${quantity} units of ${medicineName} (batch ${batchNumber}) sent back to supplier`);
    return { ok: true, message: `Return ${id} recorded — ${quantity} units removed from stock.` };
  },

  setReturnStatus: (id, status) => {
    set((state) => ({ returns: state.returns.map((r) => (r.id === id ? { ...r, status } : r)) }));
    get().logActivity('returned', `${id} marked as ${status}`);
  },

  // ---- Notifications -------------------------------------------------------
  // Notifications are generated live from stock/prescription state (utils/notifications.js);
  // only which ones have been read is stored.
  markNotificationRead: (key) =>
    set((state) => (state.readNotificationKeys.includes(key) ? state : { readNotificationKeys: [...state.readNotificationKeys, key] })),
  markAllNotificationsRead: (keys) =>
    set((state) => ({ readNotificationKeys: [...new Set([...state.readNotificationKeys, ...keys])] })),
}), {
  name: 'lunar-pharmacy-v1',
  // v1: demo medicines saved with a "Strip (N)" unit are counted singly (Tablet / Capsule).
  // v2: prescription priority "Urgent" was removed; saved ones become "Emergency".
  version: 2,
  migrate: (saved) => ({
    ...saved,
    medicines: (saved?.medicines || []).map((m) => (/^strip/i.test(m.unit || '') ? { ...m, unit: m.form === 'Capsule' ? 'Capsule' : 'Tablet' } : m)),
    ...(saved?.prescriptions && { prescriptions: saved.prescriptions.map((p) => (p.priority === 'Urgent' ? { ...p, priority: 'Emergency' } : p)) }),
  }),
  storage: createJSONStorage(() => safeLocalStorage),
  partialize: (state) => Object.fromEntries(PERSISTED_KEYS.map((k) => [k, state[k]])),
}));

