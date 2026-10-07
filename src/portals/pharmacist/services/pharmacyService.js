// Thin data-access layer for the pharmacist portal. Every function here is a
// synchronous read of the local mock dataset today; the pharmacyStore only
// ever calls through this module, so swapping these for real `fetch()` calls
// against a backend later doesn't require touching any component.
import { medicines } from '../data/medicines';
import { prescriptions } from '../data/prescriptions';
import { suppliers } from '../data/suppliers';
import { purchaseOrders } from '../data/purchaseOrders';
import { pharmacyActivity } from '../data/pharmacyActivity';
import { patients } from '../data/patients';
import { returns } from '../data/returns';
import { documents } from '../data/documents';
import { notifications } from '../data/notifications';
import { transfers } from '../data/transfers';

const clone = (value) => (typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value)));

export const pharmacyService = {
  getMedicines: () => clone(medicines),
  getPrescriptions: () => clone(prescriptions),
  getSuppliers: () => clone(suppliers),
  getPurchaseOrders: () => clone(purchaseOrders),
  getActivity: () => clone(pharmacyActivity),
  getPatients: () => clone(patients),
  getReturns: () => clone(returns),
  getDocuments: () => clone(documents),
  getNotifications: () => clone(notifications),
  getTransfers: () => clone(transfers),
};
