import axiosInstance from '../axios/axios.js';

/**
 * HMIS – Speciality & Attending Doctor APIs
 * Frontend integration service for:
 * 1. GET /doctors/specializations
 * 2. GET /doctors?specialization=<selected speciality>
 *
 * Allowed roles: SuperAdmin, Admin (requires Bearer token via existing Axios instance).
 */

/**
 * Standard error formatter for Speciality & Doctor APIs
 * @param {Error} error
 * @param {string} fallbackMsg
 * @returns {Error}
 */
export const formatSpecialityDoctorError = (error, fallbackMsg) => {
  const status = error?.response?.status;
  const serverMsg = error?.response?.data?.message || error?.response?.data?.Message;
  let message = serverMsg || error?.message || fallbackMsg;

  if (status === 401) {
    message = 'Authentication required / Invalid or expired token. Please log in again.';
  } else if (status === 403) {
    message = 'Only SuperAdmin / Admin users can perform this action.';
  } else if (error?.message === 'Network Error' || !error?.response) {
    message = error?.networkDiagnostic || 'Network error: Backend server is unreachable. Please check your connection.';
  }

  const err = new Error(message);
  err.status = status;
  err.fieldErrors = error?.response?.data?.errors || {};
  err.originalError = error;
  return err;
};

/**
 * API 1 – Get Specialities
 * GET /doctors/specializations
 *
 * Returns each speciality once, sorted A-Z.
 * Each string in `data` is one dropdown option.
 *
 * @returns {Promise<string[]>} List of specialities
 */
export const fetchSpecializations = async () => {
  try {
    const response = await axiosInstance.get('/doctors/specializations');
    const rawData = response.data?.data;

    if (!Array.isArray(rawData)) {
      return [];
    }

    // Display each speciality only once, preserving order returned by the API
    const seen = new Set();
    const uniqueSpecialities = [];

    for (const item of rawData) {
      const name = typeof item === 'string' ? item.trim() : String(item?.specialization || item?.name || '').trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        uniqueSpecialities.push(name);
      }
    }

    return uniqueSpecialities;
  } catch (error) {
    throw formatSpecialityDoctorError(error, 'Failed to load specialities from backend.');
  }
};

/**
 * API 2 – Get Doctors by Speciality
 * GET /doctors?specialization=<selected speciality>
 *
 * Query param `specialization`: exact speciality text, URL-encoded automatically by Axios params.
 * Note: Do NOT send `page` or `pageSize` parameters, so the full list comes back.
 * Only active doctors returned.
 *
 * @param {string} specialization
 * @returns {Promise<Array<{DoctorId: number|string, DoctorName: string, Specialization: string, ConsultationFee?: number, AvailableDays?: string, ShiftTime?: string}>>}
 */
/**
 * API 3 – Public Landing Page Doctors API (Per 16 Nov 2026 Spec)
 * GET /patient-appointments/landing-doctors
 * Public API (no token, no login) for showing doctors on the landing page.
 * Replaces /doctors which returned 403.
 *
 * @param {string} [specialization] - Optional specialization filter (or 'All' for all)
 * @returns {Promise<Array<{DoctorId: number, DoctorName: string, Specialization: string}>>}
 */
export const fetchLandingDoctors = async (specialization = 'All') => {
  const params = {};
  if (specialization && specialization !== 'All') {
    params.specialization = String(specialization).trim().slice(0, 100);
  }

  try {
    const response = await axiosInstance.get('/patient-appointments/landing-doctors', {
      params: Object.keys(params).length > 0 ? params : undefined,
      skipAuth: true,
      headers: { Authorization: '' },
      timeout: 8000,
    });
    return response.data?.data || [];
  } catch (error) {
    throw formatSpecialityDoctorError(error, 'Failed to load landing doctors.');
  }
};

export const fetchDoctorsBySpecialization = async (specialization) => {
  if (!specialization || !String(specialization).trim()) {
    return [];
  }

  const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;

  try {
    let rawList = [];

    // If unauthenticated (landing page visitor), directly use public landing-doctors endpoint
    if (!token) {
      rawList = await fetchLandingDoctors(specialization);
    } else {
      try {
        const response = await axiosInstance.get('/doctors', {
          params: {
            specialization: String(specialization).trim(),
          },
          timeout: 8000,
        });
        rawList = response.data?.data || [];
      } catch (err) {
        if (err.response?.status === 403 || err.response?.status === 401) {
          rawList = await fetchLandingDoctors(specialization);
        } else {
          throw err;
        }
      }
    }

    if (!Array.isArray(rawList)) {
      return [];
    }

    // Filter only active doctors if isActive/status flag is present
    const activeDoctors = rawList
      .filter((doc) => {
        if (!doc) return false;
        if (doc.isActive === false || doc.IsActive === false) return false;
        if (doc.status === 'Inactive' || doc.DutyStatus === 'Inactive' || doc.dutyStatus === 'Inactive') return false;
        return true;
      })
      .map((doc) => {
        const doctorId = doc.DoctorId ?? doc.doctorId ?? doc.id;
        const doctorName = doc.DoctorName || doc.doctorName || doc.name || `Dr. ${doc.FirstName || doc.firstName || ''} ${doc.LastName || doc.lastName || ''}`.trim();
        const spec = doc.Specialization || doc.specialization || doc.specialty || specialization;
        const fee = doc.ConsultationFee ?? doc.consultationFee ?? doc.fee;
        const days = doc.AvailableDays ?? doc.availableDays;
        const shift = doc.ShiftTime ?? doc.shiftTime;

        return {
          DoctorId: doctorId,
          DoctorName: doctorName,
          Specialization: spec,
          ConsultationFee: fee,
          AvailableDays: days,
          ShiftTime: shift,
          raw: doc,
        };
      });

    return activeDoctors;
  } catch (error) {
    throw formatSpecialityDoctorError(error, `Failed to load doctors for "${specialization}".`);
  }
};

export default {
  fetchSpecializations,
  fetchDoctorsBySpecialization,
  fetchLandingDoctors,
  formatSpecialityDoctorError,
};

