import { daysAgo } from '../utils/date';

export const pharmacyActivity = [
  { id: 'ACT-802', type: 'received', message: 'PO-1041 received from Cipla Ltd. — 500 units added to stock', by: 'Pharmacy Staff', timestamp: daysAgo(6) },
  { id: 'ACT-803', type: 'stock_adjusted', message: 'Stock adjusted for Paracetamol 500mg — 12 units marked Damaged', by: 'Pharmacy Staff', timestamp: daysAgo(30) },
  { id: 'ACT-804', type: 'po_created', message: 'Purchase order PO-1044 created for Cipla Ltd.', by: 'Pharmacy Staff', timestamp: daysAgo(1) },
  { id: 'ACT-805', type: 'returned', message: 'Return RET-3003 restocked — Cetirizine 10mg x1', by: 'Pharmacy Staff', timestamp: daysAgo(1) },
  { id: 'ACT-806', type: 'prescription_received', message: 'New prescription RX-2040 received from Dr. Sameera Nanda', by: 'System', timestamp: daysAgo(0) },
  { id: 'ACT-807', type: 'expiry_alert', message: 'Batch INS-2390 (Insulin Glargine) flagged nearing expiry', by: 'System', timestamp: daysAgo(2) },
  { id: 'ACT-809', type: 'po_created', message: 'Purchase order PO-1043 created for Sanofi India Ltd.', by: 'Pharmacy Staff', timestamp: daysAgo(3) },
  { id: 'ACT-811', type: 'received', message: 'PO-1040 received from Abbott Healthcare Pvt. Ltd. — 150 units added to stock', by: 'Pharmacy Staff', timestamp: daysAgo(5) },
  { id: 'ACT-810', type: 'returned', message: 'Batch SAL-2350 disposed under manufacturer recall RET-3002', by: 'Pharmacy Staff', timestamp: daysAgo(15) },
];
