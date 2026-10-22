import { daysAgo } from '../utils/date';

// Destination departments reuse the same department names already present in
// prescriptions.js, so transfer records stay grounded in the rest of the
// mock hospital data rather than inventing an unrelated department list.
export const transfers = [
  { id: 'TR-501', medicineId: 'MED-012', medicineName: 'Ceftriaxone 1g Injection', quantity: 20, toDepartment: 'Emergency', notes: 'Restocking emergency ward crash cart.', status: 'Received', date: daysAgo(6) },
  { id: 'TR-502', medicineId: 'MED-010', medicineName: 'Insulin Glargine 100IU/ml', quantity: 5, toDepartment: 'General Medicine', notes: '', status: 'Dispatched', date: daysAgo(2) },
  { id: 'TR-503', medicineId: 'MED-001', medicineName: 'Paracetamol 500mg', quantity: 100, toDepartment: 'Orthopedics', notes: 'Ward stock replenishment.', status: 'Approved', date: daysAgo(1) },
  { id: 'TR-504', medicineId: 'MED-009', medicineName: 'Salbutamol Inhaler 100mcg', quantity: 3, toDepartment: 'Pulmonology', notes: 'Urgent request from ward nurse.', status: 'Requested', date: daysAgo(0) },
];
