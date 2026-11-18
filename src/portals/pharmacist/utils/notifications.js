import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePharmacyStore } from '../store/pharmacyStore';
import { pharmacyService } from '../services/pharmacyService';

const BASE = '/portal/pharmacist';
const PENDING = ['New', 'Pending Review', 'Partially Dispensed'];

// Stock and purchase-order notifications come from the real Stock Alerts API (GET /pharmacy-stock-alerts).
// `key` is stable per condition, so "read" survives reloads, and a condition that clears drops out.
// The API has no event time, so these have no timestamp. An alert marked Reviewed counts as read.
const fromAlert = (a) => {
  const name = a.MedicineName;
  switch (a.AlertType) {
    case 'OUT_OF_STOCK': return { key: `oos-${a.MedicineId}`, type: 'critical', message: `${name} is out of stock.`, to: `${BASE}/alerts` };
    case 'EXPIRED': return { key: `expd-${a.MedicineId}`, type: 'critical', message: `${name} has expired stock — remove it from the shelf.`, to: `${BASE}/expiry` };
    case 'EXPIRING_SOON': {
      const d = Number(a.DaysToExpiry);
      return { key: `exp-${a.MedicineId}`, type: 'warning', message: d === 0 ? `${name} expires today.` : `${name} expires in ${d} day${d === 1 ? '' : 's'}.`, to: `${BASE}/expiry` };
    }
    case 'LOW_STOCK': return { key: `low-${a.MedicineId}`, type: 'warning', message: `${name} is low — ${a.AvailableQuantity} left (reorder at ${a.ReorderLevel}).`, to: `${BASE}/alerts` };
    case 'PURCHASE_ORDER':
      return a.PurchaseOrderStatus === 'Pending Approval'
        ? { key: `po-${a.PurchaseOrderId}`, type: 'info', message: `${a.PurchaseOrderNumber} (${a.SupplierName}) is waiting for approval.`, to: `${BASE}/purchase-orders` }
        : null;
    default: return null;
  }
};

// Prescriptions still come from the store (the Prescriptions page is not connected yet).
const fromPrescriptions = (prescriptions) => prescriptions
  .filter((p) => PENDING.includes(p.status) && ['Emergency', 'Urgent'].includes(p.priority))
  .map((p) => ({ key: `rx-${p.id}`, type: p.priority === 'Emergency' ? 'critical' : 'warning', message: `${p.priority} prescription ${p.id} for ${p.patientName} is waiting.`, to: `${BASE}/dispensing/${p.id}`, timestamp: p.date }));

// Live notifications with their read state — shared by the header bell and the Notifications page.
// Reloaded on every page change, so stock you just received or adjusted is reflected straight away.
export function useLiveNotifications() {
  const { pathname } = useLocation();
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  const readKeys = usePharmacyStore((s) => s.readNotificationKeys);
  const [alerts, setAlerts] = useState([]);
  useEffect(() => {
    let stale = false;
    pharmacyService.stockAlerts.list()
      .then(({ rows }) => { if (!stale) setAlerts(rows); })
      .catch(() => {}); // the bell keeps its last list; the Stock Alerts page shows the error
    return () => { stale = true; };
  }, [pathname]);
  return useMemo(() => {
    const rank = { critical: 0, warning: 1, info: 2 };
    const list = [
      ...alerts.map((a) => { const n = fromAlert(a); return n && { ...n, read: !!a.Reviewed || readKeys.includes(n.key) }; }).filter(Boolean),
      ...fromPrescriptions(prescriptions).map((n) => ({ ...n, read: readKeys.includes(n.key) })),
    ];
    return list.sort((a, b) => rank[a.type] - rank[b.type] || new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
  }, [alerts, prescriptions, readKeys]);
}
