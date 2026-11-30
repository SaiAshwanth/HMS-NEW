import { daysUntil } from './date';

// Status of a single batch, derived from its expiry date — never hardcoded
// so it stays correct as time passes (and once real data lands from an API).
export function getBatchStatus(batch) {
  const d = daysUntil(batch.expiryDate);
  if (d < 0) return 'Expired';
  if (d <= 30) return 'Expiring Soon';
  return 'Active';
}

// Buying price per unit. medicine.purchasePrice is set when the medicine is added, edited, or
// stock is received, so it is the current price. Older data without it falls back to the most
// recently stocked batch (the movement log is newest-first).
export function getLatestPurchasePrice(medicine) {
  if (medicine.purchasePrice) return medicine.purchasePrice;
  const mv = medicine.movements.find((x) => (x.type === 'Received' || x.type === 'Opening Stock') && medicine.batches.some((b) => b.batchNumber === x.batch));
  return (mv ? medicine.batches.find((b) => b.batchNumber === mv.batch) : medicine.batches[0])?.purchasePrice || 0;
}

// Quantity still to arrive on open purchase orders, and which orders. Shared by Inventory and
// Purchase Orders so both show the same number. Matched by name: sample orders carry no medicine id.
const OPEN_PO_STATUSES = ['Draft', 'Pending Approval', 'Approved', 'Ordered', 'Partially Received'];
export function getOnOrder(medicine, purchaseOrders) {
  let qty = 0;
  const ids = [];
  purchaseOrders.forEach((po) => {
    if (!OPEN_PO_STATUSES.includes(po.status)) return;
    const due = po.items.filter((i) => i.medicineName === medicine.name).reduce((sum, i) => sum + Math.max(0, i.quantity - (i.receivedQty || 0)), 0);
    if (due > 0) { qty += due; ids.push(po.id); }
  });
  return { qty, ids };
}

export function getTotalStock(medicine) {
  return medicine.batches.reduce((sum, b) => sum + (getBatchStatus(b) === 'Expired' ? 0 : b.quantity), 0);
}

export function getNearestExpiry(medicine) {
  const usable = medicine.batches.filter((b) => b.quantity > 0);
  if (!usable.length) return null;
  return usable.reduce((min, b) => (b.expiryDate < min ? b.expiryDate : min), usable[0].expiryDate);
}

export function getMedicineStatus(medicine) {
  const stock = getTotalStock(medicine);
  if (stock === 0) return 'Out of Stock';
  const nearest = getNearestExpiry(medicine);
  const d = nearest ? daysUntil(nearest) : 999;
  if (d < 0) return 'Expired';
  if (d <= 30) return 'Expiring Soon';
  if (stock <= medicine.reorderLevel) return 'Low Stock';
  return 'In Stock';
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);
}

export function getInventoryBreakdown(medicines) {
  const counts = { 'In Stock': 0, 'Low Stock': 0, 'Out of Stock': 0, 'Expiring Soon': 0, Expired: 0 };
  medicines.forEach((m) => {
    counts[getMedicineStatus(m)] = (counts[getMedicineStatus(m)] || 0) + 1;
  });
  return counts;
}

// ---- Prescription & dispensing activity (shared by Dashboard and Reports) ----

export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
};

// Distinct prescriptions dispensed per calendar day, from patients' dispensing
// history (the record the dispensing workflow writes to).
export function getDispensedByDay(patients) {
  const seen = new Set();
  const byDay = {};
  patients.forEach((p) =>
    (p.dispensingHistory || []).forEach((h) => {
      if (!h.rxId || !(h.qty > 0)) return;
      const key = `${h.rxId}|${dayKey(h.date)}`;
      if (seen.has(key)) return;
      seen.add(key);
      byDay[dayKey(h.date)] = (byDay[dayKey(h.date)] || 0) + 1;
    })
  );
  return byDay;
}

// One point per calendar day from `from` to `to` (inclusive):
// received = prescriptions dated that day, dispensed = from getDispensedByDay.
export function buildDailySeries(from, to, prescriptions, dispensedByDay) {
  const receivedByDay = {};
  prescriptions.forEach((p) => { receivedByDay[dayKey(p.date)] = (receivedByDay[dayKey(p.date)] || 0) + 1; });
  const out = [];
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  while (d <= end && out.length < 400) {
    const key = dayKey(d);
    out.push({ key, date: new Date(d), received: receivedByDay[key] || 0, dispensed: dispensedByDay[key] || 0 });
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export const lastNDays = (n) => {
  const from = new Date();
  from.setDate(from.getDate() - (n - 1));
  return [from, new Date()];
};

// Batch number from the box/invoice: 3-50 characters, letters, numbers, '-' or '/' (e.g. BATCH-2501).
// Shared by Add Medicine and Receive Goods so both accept the same batches.
export const BATCH_RE = /^[A-Za-z0-9][A-Za-z0-9/-]{2,49}$/;
export const BATCH_MESSAGE = "Use 3-50 letters, numbers, '-' or '/', e.g. BATCH-2501.";

// One phone format everywhere (Pharma-018): Indian mobiles as +91 98765 43210, anything else as entered.
export const formatPhone = (value) => {
  const raw = String(value || '').trim();
  const d = raw.replace(/\D/g, '');
  const ten = d.length === 10 ? d : (d.length === 12 && d.startsWith('91')) || (d.length === 11 && d.startsWith('0')) ? d.slice(-10) : '';
  return /^[6-9]/.test(ten) ? `+91 ${ten.slice(0, 5)} ${ten.slice(5)}` : raw;
};
// Same number however it was typed (+91 / 0 / spaces / dashes) — for duplicate checks.
export const phoneKey = (value) => String(value || '').replace(/\D/g, '').slice(-10);
