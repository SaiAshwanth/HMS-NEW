import axiosInstance from '../../../axios/axios';

/**
 * Service for handling Admin portal API requests.
 * Uses documented backend endpoints under /api/v1/admin-profile/ and /admin-profile/
 */

const getWithFallback = async (primaryPath, fallbackPath) => {
  try {
    const res = await axiosInstance.get(primaryPath);
    return res.data;
  } catch (error) {
    if (error.response?.status === 404 && fallbackPath) {
      const fallbackRes = await axiosInstance.get(fallbackPath);
      return fallbackRes.data;
    }
    throw error;
  }
};

export const adminService = {
  /**
   * Fetch all registered patients
   * GET /api/v1/admin-profile/patients
   */
  getPatients: async () => {
    return getWithFallback('/api/v1/admin-profile/patients', '/admin-profile/patients');
  },

  /**
   * Fetch single patient by PatientId, UserId, or Username
   * GET /api/v1/admin-profile/patients/:key
   */
  getPatientByKey: async (key) => {
    const encoded = encodeURIComponent(key);
    return getWithFallback(
      `/api/v1/admin-profile/patients/${encoded}`,
      `/admin-profile/patients/${encoded}`
    );
  },

  /**
   * Fetch all registered doctors
   * GET /api/v1/admin-profile/doctors
   */
  getDoctors: async () => {
    return getWithFallback('/api/v1/admin-profile/doctors', '/admin-profile/doctors');
  },

  /**
   * Fetch single doctor by DoctorId or DoctorName
   * GET /api/v1/admin-profile/doctors/:key
   */
  getDoctorByKey: async (key) => {
    const encoded = encodeURIComponent(key);
    return getWithFallback(
      `/api/v1/admin-profile/doctors/${encoded}`,
      `/admin-profile/doctors/${encoded}`
    );
  },

  /**
   * Fetch all registered pharmacists
   * GET /api/v1/admin-profile/pharmacists
   */
  getPharmacists: async () => {
    return getWithFallback('/api/v1/admin-profile/pharmacists', '/admin-profile/pharmacists');
  },

  /**
   * Fetch single pharmacist by key
   * GET /api/v1/admin-profile/pharmacists/:key
   */
  getPharmacistByKey: async (key) => {
    const encoded = encodeURIComponent(key);
    return getWithFallback(
      `/api/v1/admin-profile/pharmacists/${encoded}`,
      `/admin-profile/pharmacists/${encoded}`
    );
  },
};

export default adminService;
