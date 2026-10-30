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
  // The logged-in pharmacist's own profile: GET /pharmacist-profile, PUT /pharmacist-profile
  // Resolves to null when no profile has been created yet (404).
  getMyProfile: async () => {
    try {
      const { data: json } = await axiosInstance.get('/pharmacist-profile', { timeout: 15000 });
      const p = Array.isArray(json?.data) ? json.data[0] : json?.data;
      if (!p) return null;
      const time = (t) => String(t || '').slice(0, 5); // "09:00" (also trims "09:00:00")
      return {
        pharmacistId: p.PharmacistId ?? p.pharmacistId,
        PharmacistId: p.PharmacistId ?? p.pharmacistId,
        userId: p.UserId ?? p.userId,
        UserId: p.UserId ?? p.userId,
        firstName: p.FirstName || p.firstName || '',
        lastName: p.LastName || p.lastName || '',
        phone: p.Phone || p.phone || '',
        email: p.Email || p.email || '',
        shiftStart: time(p.ShiftStartTime || p.shiftStartTime),
        shiftEnd: time(p.ShiftEndTime || p.shiftEndTime),
      };
    } catch (error) {
      if (error.response?.status === 404) return null;
      throw error;
    }
  },

  updateMyProfile: async ({ firstName, lastName, phone, email }) => {
    const payload = {
      firstName: String(firstName || '').trim(),
      lastName: lastName ? String(lastName).trim() : '',
      phone: String(phone || '').replace(/^\+91\s*/, '').trim(),
      email: String(email || '').trim(),
    };
    const response = await axiosInstance.put('/pharmacist-profile', payload);
    return response.data;
  },
};
