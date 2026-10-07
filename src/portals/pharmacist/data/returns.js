import { daysAgo } from '../utils/date';

export const returns = [
  { id: 'RET-3006', type: 'Expired Medicine', medicineName: 'Diclofenac Gel 1%', batchNumber: 'DCG-2340', source: 'Internal Stock', quantity: 12, reason: 'Batch expired, pending disposal', date: daysAgo(20), status: 'Pending' },
  { id: 'RET-3005', type: 'Patient Return', medicineName: 'Omeprazole 20mg', batchNumber: 'OMP-2407', source: 'Suresh Pillai (PT-1005)', quantity: 4, reason: 'Prescription changed by doctor', date: daysAgo(2), status: 'Reviewed' },
  { id: 'RET-3004', type: 'Damaged Medicine', medicineName: 'Ibuprofen 400mg', batchNumber: 'IBU-2409', source: 'Internal Stock', quantity: 6, reason: 'Strip damaged during shelving', date: daysAgo(5), status: 'Accepted' },
  { id: 'RET-3003', type: 'Wrong Medicine', medicineName: 'Cetirizine 10mg', batchNumber: 'CET-2411', source: 'Divya Krishnan (PT-1006)', quantity: 1, reason: 'Dispensed in error, patient prescribed Loratadine', date: daysAgo(9), status: 'Restocked' },
  { id: 'RET-3002', type: 'Recall', medicineName: 'Salbutamol Inhaler 100mcg', batchNumber: 'SAL-2350', source: 'Manufacturer Recall Notice', quantity: 3, reason: 'Manufacturer quality recall', date: daysAgo(15), status: 'Disposed' },
  { id: 'RET-3001', type: 'Patient Return', medicineName: 'Vitamin D3 60000IU', batchNumber: 'VTD-2406', source: 'Arvind Rao (PT-1001)', quantity: 2, reason: 'Duplicate purchase', date: daysAgo(18), status: 'Rejected' },
];

export function getReturnById(id) {
  return returns.find((r) => r.id === id) || null;
}
