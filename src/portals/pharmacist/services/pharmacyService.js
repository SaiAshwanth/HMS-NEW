// Data-access layer for the pharmacist portal.
// - get*() functions: demo data for the screens not yet on the API (used by pharmacyStore).
// - profile, inventory, purchaseOrders, expiry: the real backend APIs.
import { medicines } from '../data/medicines';
import { prescriptions } from '../data/prescriptions';
import { suppliers } from '../data/suppliers';
import { purchaseOrders } from '../data/purchaseOrders';
import { pharmacyActivity } from '../data/pharmacyActivity';
import { patients } from '../data/patients';
import { returns } from '../data/returns';
import axiosInstance from '../../../axios/axios';

// Pharmacy APIs (inventory + profile) use the SAME backend as login (axios.js baseURL): the token's user id
// only exists in that backend's database. Set VITE_PHARMACY_API_BASE_URL only if pharmacy really runs elsewhere.
// undefined -> axios falls back to the shared instance's baseURL.
const PHARMACY_API = import.meta.env.VITE_PHARMACY_API_BASE_URL || undefined;
const api = (config) => axiosInstance.request({ baseURL: PHARMACY_API, timeout: 20000, ...config }).then((r) => r.data);
// "All" / blank filters are left out of the query string.
const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null && v !== 'All'));

// The message to show for a failed API call: the server's own text, or the 422 field messages.
// The backend answers "Route not found" (404) for an API it doesn't have yet.
export const isMissingApi = (error) => error?.response?.status === 404 && /^Route not found/i.test(error?.response?.data?.message || '');

export const apiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (isMissingApi(error)) return 'This option is not available on the server yet — the backend API still needs to be added.';
  if (Array.isArray(data?.errors) && data.errors.length) return data.errors.map((e) => e.message).join(' ');
  if (data?.message) return data.message;
  if (!error?.response) return 'Cannot reach the pharmacy server. Check your connection and try again.';
  return fallback;
};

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
      const { data: json } = await axiosInstance.get('/pharmacist-profile', { baseURL: PHARMACY_API, timeout: 15000 });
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
    const response = await axiosInstance.put('/pharmacist-profile', payload, { baseURL: PHARMACY_API });
    return response.data;
  },

  // ---- Inventory (GET/POST/PUT /pharmacy-inventory/...) ---------------------
  // Raw API rows; pages/Inventory.jsx maps them to the screen's fields.
  inventory: {
    categories: () => api({ url: '/pharmacy-inventory/categories' }).then((j) => j.data || []),
    suppliers: () => api({ url: '/pharmacy-inventory/suppliers' }).then((j) => j.data || []),
    storageLocations: () => api({ url: '/pharmacy-inventory/storage-locations' }).then((j) => j.data || []),
    summary: () => api({ url: '/pharmacy-inventory/summary' }).then((j) => (Array.isArray(j.data) ? j.data[0] : j.data) || {}),
    // params: search, categoryId, supplierId, storageLocation, status, sortBy, sortDir, pageNumber, pageSize (0 = all rows)
    medicines: (params) => api({ url: '/pharmacy-inventory/medicines', params: clean(params) })
      .then((j) => ({ rows: j.data || [], total: j.meta?.totalRows ?? (j.data || []).length })),
    medicine: (id) => api({ url: `/pharmacy-inventory/medicines/${id}` }).then((j) => j.data),
    createMedicine: (body) => api({ method: 'post', url: '/pharmacy-inventory/medicines', data: body }),
    updateMedicine: (id, body) => api({ method: 'put', url: `/pharmacy-inventory/medicines/${id}`, data: body }),
    adjustStock: (id, body) => api({ method: 'post', url: `/pharmacy-inventory/medicines/${id}/adjust-stock`, data: body }),
    stockMovements: (medicineId) => api({ url: '/pharmacy-inventory/stock-movements', params: { medicineId } }).then((j) => j.data || []),
    // New master entries (Add new Category / Supplier). 409 = already exists.
    createCategory: (body) => api({ method: 'post', url: '/pharmacy-inventory/categories', data: body }),
    createSupplier: (body) => api({ method: 'post', url: '/pharmacy-inventory/suppliers', data: body }),
    // Forms already saved on medicines. [] while the backend doesn't have this API yet (404),
    // so the standard form list still shows.
    dosageForms: () => api({ url: '/pharmacy-inventory/dosage-forms' })
      .then((j) => (j.data || []).map((r) => r.DosageForm ?? r.dosage_form).filter(Boolean))
      .catch((e) => { if (e.response?.status === 404) return []; throw e; }),
  },

  // ---- Purchase Orders + Goods Received (/pharmacy-purchase-orders/...) ------
  // Raw API rows; pages/PurchaseOrders.jsx and pages/GoodsReceived.jsx map them to the screen's fields.
  purchaseOrders: {
    // params: search, status, receivableOnly, pageNumber, pageSize. totalOrders = all POs (null when the filtered list is empty).
    // totalRows = matching rows when the server pages the list; null while it doesn't (all rows are returned).
    list: (params) => api({ url: '/pharmacy-purchase-orders', params: clean(params) })
      .then((j) => ({ rows: j.data || [], totalOrders: j.meta?.totalOrders ?? null, totalRows: j.meta?.totalRows ?? null })),
    medicines: () => api({ url: '/pharmacy-purchase-orders/medicines' }).then((j) => j.data || []),
    recentReceipts: (top = 8) => api({ url: '/pharmacy-purchase-orders/recent-receipts', params: { top } }).then((j) => j.data || []),
    get: (id) => api({ url: `/pharmacy-purchase-orders/${id}` }).then((j) => j.data),
    create: (body) => api({ method: 'post', url: '/pharmacy-purchase-orders', data: body }),
    setStatus: (id, status) => api({ method: 'patch', url: `/pharmacy-purchase-orders/${id}/status`, data: { status } }),
    receive: (id, lines) => api({ method: 'post', url: `/pharmacy-purchase-orders/${id}/receive`, data: { lines } }),
  },

  // ---- Stock Alerts (/pharmacy-stock-alerts) ----------------------------------
  // Raw API rows (one per medicine + one per open PO) and meta counts; pages/StockAlerts.jsx maps them.
  stockAlerts: {
    list: (params = {}) => api({ url: '/pharmacy-stock-alerts', params: clean(params) }).then((j) => ({ rows: j.data || [], meta: j.meta || {} })),
    // { alertType, medicineId } or { alertType: 'PURCHASE_ORDER', purchaseOrderId }, reviewed: true = Mark Reviewed, false = Undo.
    setReview: (body) => api({ method: 'put', url: '/pharmacy-stock-alerts/review', data: body }),
  },

  // ---- Expiry Tracking (/pharmacy-expiry/...) --------------------------------
  // Raw API rows; pages/ExpiryTracking.jsx maps them. Disposal uses inventory.adjustStock.
  expiry: {
    batches: () => api({ url: '/pharmacy-expiry/batches' }).then((j) => j.data || []),
    returns: () => api({ url: '/pharmacy-expiry/returns' }).then((j) => j.data || []),
    createReturn: (body) => api({ method: 'post', url: '/pharmacy-expiry/returns', data: body }),
    setReturnStatus: (id, status) => api({ method: 'patch', url: `/pharmacy-expiry/returns/${id}/status`, data: { status } }),
  },
};
