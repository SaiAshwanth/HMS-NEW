import { daysAgo } from '../utils/date';

// `to` is the module each notification is actually about — clicking a
// notification should take the pharmacist straight to that module rather
// than to a generic notifications list.
export const notifications = [
  { id: 'NOT-901', type: 'critical', message: 'Salbutamol Inhaler 100mcg is out of stock.', timestamp: daysAgo(0), read: false, to: '/portal/pharmacist/inventory' },
  { id: 'NOT-902', type: 'warning', message: 'Amoxicillin 500mg is below reorder level.', timestamp: daysAgo(0), read: false, to: '/portal/pharmacist/inventory' },
  { id: 'NOT-903', type: 'warning', message: '24 medicines expire within 30 days.', timestamp: daysAgo(0), read: false, to: '/portal/pharmacist/expiry' },
  { id: 'NOT-904', type: 'info', message: 'PO-1042 has been partially received.', timestamp: daysAgo(1), read: false, to: '/portal/pharmacist/purchase-orders' },
  { id: 'NOT-905', type: 'info', message: 'Prescription RX-2034 is waiting for dispensing.', timestamp: daysAgo(1), read: true, to: '/portal/pharmacist/prescriptions' },
  { id: 'NOT-906', type: 'warning', message: 'Insulin Glargine 100IU/ml batch INS-2390 expires in 18 days.', timestamp: daysAgo(2), read: true, to: '/portal/pharmacist/expiry' },
  { id: 'NOT-907', type: 'info', message: 'Purchase order PO-1044 is pending your approval.', timestamp: daysAgo(2), read: false, to: '/portal/pharmacist/purchase-orders' },
  { id: 'NOT-908', type: 'critical', message: 'Diclofenac Gel 1% batch DCG-2340 has expired and needs disposal.', timestamp: daysAgo(3), read: true, to: '/portal/pharmacist/expiry' },
];
