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
import axiosInstance from '../../../axios/axios';

const clone = (value) => (typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value)));

export const pharmacyService = {
  getMedicines: () => clone(medicines),
  getPrescriptions: () => clone(prescriptions),
  getSuppliers: () => clone(suppliers),
  getPurchaseOrders: () => clone(purchaseOrders),
  getActivity: () => clone(pharmacyActivity),
  getPatients: () => clone(patients),
  getReturns: () => clone(returns),

  // ---- Real backend --------------------------------------------------------
  // The logged-in pharmacist's own profile (read-only — only SuperAdmin can edit it).
  // GET /api/v1/pharmacist-profile → { success, message, data: { PharmacistId, UserId, FirstName, LastName, Phone, ShiftStartTime, ShiftEndTime } }
  // Resolves to null when no profile has been created yet (404).
  getMyProfile: async () => {
    try {
      // Base URL is http://192.168.0.105:5000, so the full path includes /api/v1.
      const { data: json } = await axiosInstance.get('/api/v1/pharmacist-profile', { timeout: 15000 }); // don't hang on 'Loading…' if the server is slow
      const p = Array.isArray(json?.data) ? json.data[0] : json?.data;
      if (!p) return null;
      const time = (t) => String(t || '').slice(0, 5); // "09:00" (also trims "09:00:00")
      return {
        pharmacistId: p.PharmacistId,
        userId: p.UserId,
        firstName: p.FirstName || '',
        lastName: p.LastName || '',
        phone: p.Phone || '',
        shiftStart: time(p.ShiftStartTime),
        shiftEnd: time(p.ShiftEndTime),
      };
    } catch (error) {
      if (error.response?.status === 404) return null;
      throw error;
    }
  },
};
