import { daysAgo } from '../utils/date';

export const pharmacyActivity = [
  { id: 'ACT-801', type: 'dispensed', message: 'Dispensed RX-2038 (Ceftriaxone 1g Injection) for Farhan Sheikh', timestamp: daysAgo(1) },
  { id: 'ACT-802', type: 'received', message: 'PO-1041 received from Cipla Ltd. — 500 units added to stock', timestamp: daysAgo(6) },
  { id: 'ACT-803', type: 'stock_adjusted', message: 'Stock adjusted for Paracetamol 500mg — 12 units marked Damaged', timestamp: daysAgo(30) },
  { id: 'ACT-804', type: 'po_created', message: 'Purchase order PO-1044 created for Cipla Ltd.', timestamp: daysAgo(1) },
  { id: 'ACT-805', type: 'returned', message: 'Return RET-3003 restocked — Cetirizine 10mg x1', timestamp: daysAgo(1) },
  { id: 'ACT-806', type: 'prescription_received', message: 'New prescription RX-2040 received from Dr. Sameera Nanda', timestamp: daysAgo(0) },
  { id: 'ACT-807', type: 'expiry_alert', message: 'Batch INS-2390 (Insulin Glargine) flagged nearing expiry', timestamp: daysAgo(2) },
  { id: 'ACT-808', type: 'dispensed', message: 'Dispensed RX-2033 (Salbutamol Inhaler) for Kavya Reddy', timestamp: daysAgo(4) },
  { id: 'ACT-809', type: 'po_created', message: 'Purchase order PO-1043 created for Sanofi India Ltd.', timestamp: daysAgo(3) },
  { id: 'ACT-811', type: 'received', message: 'PO-1040 received from Abbott Healthcare Pvt. Ltd. — 150 units added to stock', timestamp: daysAgo(5) },
  { id: 'ACT-810', type: 'returned', message: 'Batch SAL-2350 disposed under manufacturer recall RET-3002', timestamp: daysAgo(15) },
];
