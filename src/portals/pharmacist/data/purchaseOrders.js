import { daysAgo, daysFromNow } from '../utils/date';

function poTotal(items) {
  return items.reduce((sum, i) => sum + i.quantity * i.unitCost, 0);
}

const rawOrders = [
  {
    id: 'PO-1042',
    supplierName: 'Zydus Healthcare',
    orderDate: daysAgo(9),
    expectedDelivery: daysFromNow(2),
    priority: 'Normal',
    status: 'Partially Received',
    notes: 'Split delivery agreed with supplier — remaining Ceftriaxone stock due this week.',
    items: [
      { medicineName: 'Amlodipine 5mg', quantity: 200, unitCost: 18 },
      { medicineName: 'Ceftriaxone 1g Injection', quantity: 100, unitCost: 70 },
    ],
  },
  {
    id: 'PO-1043',
    supplierName: 'Sanofi India Ltd.',
    orderDate: daysAgo(3),
    expectedDelivery: daysFromNow(5),
    priority: 'Urgent',
    status: 'Ordered',
    notes: 'Cold-chain delivery — confirm CS1 fridge capacity before arrival.',
    items: [{ medicineName: 'Insulin Glargine 100IU/ml', quantity: 60, unitCost: 320 }],
  },
  {
    id: 'PO-1044',
    supplierName: 'Cipla Ltd.',
    orderDate: daysAgo(1),
    expectedDelivery: daysFromNow(6),
    priority: 'Urgent',
    status: 'Pending Approval',
    notes: 'Raised after stock-alert trigger for Amoxicillin 500mg and Salbutamol Inhaler.',
    items: [
      { medicineName: 'Amoxicillin 500mg', quantity: 300, unitCost: 32 },
      { medicineName: 'Salbutamol Inhaler 100mcg', quantity: 50, unitCost: 120 },
    ],
  },
  {
    id: 'PO-1041',
    supplierName: 'Cipla Ltd.',
    orderDate: daysAgo(9),
    expectedDelivery: daysAgo(6),
    priority: 'Normal',
    status: 'Received',
    notes: '',
    items: [
      { medicineName: 'Paracetamol 500mg', quantity: 300, unitCost: 14 },
      { medicineName: 'Cetirizine 10mg', quantity: 200, unitCost: 11 },
    ],
  },
  {
    id: 'PO-1040',
    supplierName: 'Abbott Healthcare Pvt. Ltd.',
    orderDate: daysAgo(11),
    expectedDelivery: daysAgo(5),
    priority: 'Normal',
    status: 'Received',
    notes: '',
    items: [{ medicineName: 'Ibuprofen 400mg', quantity: 150, unitCost: 19 }],
  },
  {
    id: 'PO-1038',
    supplierName: "Dr. Reddy's Laboratories",
    orderDate: daysAgo(18),
    expectedDelivery: daysAgo(11),
    priority: 'Low',
    status: 'Cancelled',
    notes: 'Duplicate order — cancelled in favour of PO-1032.',
    items: [{ medicineName: 'Atorvastatin 10mg', quantity: 100, unitCost: 40 }],
  },
];

export const purchaseOrders = rawOrders.map((po) => ({ ...po, totalAmount: poTotal(po.items) }));

export function getPurchaseOrderById(id) {
  return purchaseOrders.find((p) => p.id === id) || null;
}
