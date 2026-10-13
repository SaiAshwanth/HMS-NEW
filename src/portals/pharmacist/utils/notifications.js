import { useMemo } from 'react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { getMedicineStatus, getNearestExpiry, getTotalStock } from './pharmacyHelpers';
import { daysUntil } from './date';

const BASE = '/portal/pharmacist';
const PENDING = ['New', 'Pending Review', 'Partially Dispensed'];

// Notifications generated from the live store, so the bell always matches real stock,
// prescriptions and orders. `key` is stable per condition, so "read" survives re-renders
// and reloads, and a condition that clears simply drops out of the list.
export function buildNotifications(medicines, prescriptions, purchaseOrders) {
  const list = [];
  medicines.forEach((m) => {
    const status = getMedicineStatus(m);
    const at = m.movements[0]?.date || new Date().toISOString();
    if (status === 'Out of Stock') list.push({ key: `oos-${m.id}`, type: 'critical', message: `${m.name} is out of stock.`, to: `${BASE}/inventory`, timestamp: at });
    else if (status === 'Expired') list.push({ key: `expd-${m.id}`, type: 'critical', message: `${m.name} has expired stock — remove it from the shelf.`, to: `${BASE}/expiry`, timestamp: at });
    else if (status === 'Low Stock') list.push({ key: `low-${m.id}`, type: 'warning', message: `${m.name} is low — ${getTotalStock(m)} left (reorder at ${m.reorderLevel}).`, to: `${BASE}/alerts`, timestamp: at });
    else if (status === 'Expiring Soon') {
      const d = daysUntil(getNearestExpiry(m));
      list.push({ key: `exp-${m.id}`, type: 'warning', message: `${m.name} expires in ${d} day${d === 1 ? '' : 's'}.`, to: `${BASE}/expiry`, timestamp: at });
    }
  });
  prescriptions
    .filter((p) => PENDING.includes(p.status) && ['Emergency', 'Urgent'].includes(p.priority))
    .forEach((p) => list.push({ key: `rx-${p.id}`, type: p.priority === 'Emergency' ? 'critical' : 'warning', message: `${p.priority} prescription ${p.id} for ${p.patientName} is waiting.`, to: `${BASE}/dispensing/${p.id}`, timestamp: p.date }));
  purchaseOrders
    .filter((po) => po.status === 'Pending Approval')
    .forEach((po) => list.push({ key: `po-${po.id}`, type: 'info', message: `${po.id} (${po.supplierName}) is waiting for approval.`, to: `${BASE}/purchase-orders`, timestamp: po.orderDate }));
  const rank = { critical: 0, warning: 1, info: 2 };
  return list.sort((a, b) => rank[a.type] - rank[b.type] || new Date(b.timestamp) - new Date(a.timestamp));
}

// Live notifications with their read state — shared by the header bell and the Notifications page.
export function useLiveNotifications() {
  const medicines = usePharmacyStore((s) => s.medicines);
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  const readKeys = usePharmacyStore((s) => s.readNotificationKeys);
  return useMemo(
    () => buildNotifications(medicines, prescriptions, purchaseOrders).map((n) => ({ ...n, read: readKeys.includes(n.key) })),
    [medicines, prescriptions, purchaseOrders, readKeys]
  );
}
