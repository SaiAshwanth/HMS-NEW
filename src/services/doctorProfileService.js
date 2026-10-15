import axiosInstance from '../axios/axios.js';

/**
 * Doctor Profile API Service
 * Integrates backend doctor profile and registration endpoints:
 * - POST /doctor-auth/register  (SuperAdmin creates doctor login account -> returns UserId)
 * - POST /doctor-profiles       (SuperAdmin creates doctor profile using userId -> returns DoctorId)
 * - GET  /doctor-profiles       (SuperAdmin lists all doctor profiles)
 * - GET  /doctor-profiles/:id   (SuperAdmin views single doctor profile by DoctorId)
 * - GET  /admin-profile/doctors (Admin/SuperAdmin lists doctors roster)
 * - GET  /admin-profile/doctors/:key (Admin/SuperAdmin views single doctor by DoctorId or name)
 *
 * IMPORTANT ID HANDLING:
 * - UserId: Doctor's login account identifier (returned by register; integer/string)
 * - DoctorId: Doctor's clinical profile identifier (returned by create doctor-profile; integer/string)
 * - NEVER substitute UserId for DoctorId in availability or appointments.
 */

export const extractDoctorApiError = (error, defaultMsg = 'An unexpected error occurred.') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  let message = data?.message || data?.Message || error?.message || defaultMsg;

  // Extract field-level validation errors (HTTP 422: errors: [{ field, message }])
  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    data.errors.forEach((err) => {
      if (err?.field) {
        fieldErrors[err.field] = err.message;
      }
    });
  }

  // Meaningful status-specific messaging
  if (!status) {
    if (error?.message === 'Network Error' || error?.code === 'ERR_NETWORK') {
      message =
        'Network Error: Unable to reach backend server at http://10.10.10.78:5000. Verify the backend server is running and reachable.';
    } else {
      message = error?.message || defaultMsg;
    }
  } else if (status === 401) {
    message = 'Authentication required (HTTP 401). Please log in as Super Admin.';
  } else if (status === 403) {
    message = data?.message || 'Access denied (HTTP 403): SuperAdmin privileges are required for this action.';
  } else if (status === 404) {
    message = data?.message || 'Doctor account or profile not found (HTTP 404).';
  } else if (status === 409) {
    message = data?.message || 'A doctor account or profile with these details already exists (HTTP 409 Conflict).';
  } else if (status === 422) {
    message = data?.message || 'Validation failed (HTTP 422). Please correct the highlighted fields.';
  } else if (status === 500) {
    message = 'Internal server error (HTTP 500). Please try again later.';
  }

  return { status, message, fieldErrors, raw: data };
};

export const doctorProfileService = {
  /**
   * 1. Register doctor login account
   * POST /doctor-auth/register
   * Auth: SuperAdmin
   * @param {Object} payload - { username, email, password }
   * @returns {Promise<{ userId: number|string, user: Object, raw: Object }>}
   */
  registerDoctorAccount: async ({ username, email, password }) => {
    const response = await axiosInstance.post('/doctor-auth/register', {
      username: String(username).trim(),
      email: String(email).trim(),
      password,
    });

    const data = response.data;
    const rawUser = data?.data?.user || data?.data || data?.user || {};
    const userId =
      data?.data?.UserId ??
      data?.data?.userId ??
      rawUser?.UserId ??
      rawUser?.userId ??
      data?.UserId ??
      data?.userId ??
      data?.data?.id ??
      null;

    return {
      userId,
      user: rawUser,
      message: data?.message || 'Doctor login account created successfully.',
      raw: data,
    };
  },

  /**
   * 2. Create doctor clinical profile
   * POST /doctor-profiles
   * Auth: SuperAdmin
   * @param {Object} payload - { userId, firstName, lastName, phone, email, qualificationDegree, specialization, yearsOfExperience }
   * @returns {Promise<{ doctorId: number|string, profile: Object, raw: Object }>}
   */
  createDoctorProfile: async ({
    userId,
    firstName,
    lastName,
    phone,
    email,
    qualificationDegree,
    specialization,
    yearsOfExperience,
  }) => {
    const numUserId = Number(userId);
    if (!Number.isFinite(numUserId) || numUserId <= 0) {
      throw new Error(`Invalid userId (${userId}). Profile creation requires a valid active doctor account UserId.`);
    }

    const payload = {
      userId: numUserId,
      firstName: String(firstName).trim(),
      lastName: lastName ? String(lastName).trim() : null,
      phone: String(phone).trim(),
      email: String(email).trim(),
      qualificationDegree: qualificationDegree ? String(qualificationDegree).trim() : undefined,
      specialization: specialization ? String(specialization).trim() : undefined,
      yearsOfExperience: Number.isFinite(Number(yearsOfExperience)) ? Number(yearsOfExperience) : undefined,
    };

    const response = await axiosInstance.post('/doctor-profiles', payload);
    const data = response.data;
    const rawProfile = data?.data?.doctor || data?.data?.profile || data?.data || data;

    // Capture the real DoctorId returned by backend
    const doctorId =
      data?.data?.DoctorId ??
      data?.data?.doctorId ??
      rawProfile?.DoctorId ??
      rawProfile?.doctorId ??
      data?.DoctorId ??
      data?.doctorId ??
      data?.data?.Id ??
      data?.data?.id ??
      null;

    if (!doctorId) {
      console.warn('POST /doctor-profiles response did not include an explicit DoctorId:', data);
    }

    return {
      doctorId: doctorId ? String(doctorId) : null,
      profile: rawProfile,
      message: data?.message || 'Doctor profile created successfully.',
      raw: data,
    };
  },

  /**
   * 3. List doctor profiles
   * GET /doctor-profiles
   * Auth: SuperAdmin
   * @returns {Promise<Array>} List of doctor profiles with DoctorId, UserId, etc.
   */
  getDoctorProfiles: async () => {
    const response = await axiosInstance.get('/doctor-profiles');
    const data = response.data;
    const list = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data)
      ? data
      : [];
    return list;
  },

  /**
   * 4. Get single doctor profile by DoctorId
   * GET /doctor-profiles/:doctorId
   * Auth: SuperAdmin
   * @param {string|number} doctorId
   * @returns {Promise<Object>}
   */
  getDoctorProfileById: async (doctorId) => {
    const response = await axiosInstance.get(`/doctor-profiles/${encodeURIComponent(doctorId)}`);
    return response.data?.data || response.data;
  },

  /**
   * 5. Get doctors roster for Admin
   * GET /admin-profile/doctors
   * Auth: Admin / SuperAdmin
   * @returns {Promise<Array>}
   */
  getAdminDoctors: async () => {
    const response = await axiosInstance.get('/admin-profile/doctors');
    const data = response.data;
    return Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data)
      ? data
      : [];
  },

  /**
   * 6. Get single doctor by DoctorId or key for Admin
   * GET /admin-profile/doctors/:key
   * Auth: Admin / SuperAdmin
   * @param {string|number} key
   * @returns {Promise<Object>}
   */
  getAdminDoctorByKey: async (key) => {
    const response = await axiosInstance.get(`/admin-profile/doctors/${encodeURIComponent(key)}`);
    return response.data?.data || response.data;
  },

  /**
   * 7. Fetch all registered doctor user accounts from backend
   * GET /superadmin/users?roleName=Doctor
   * Auth: SuperAdmin
   * @returns {Promise<Array>} List of doctor accounts with authentic UserId, Username, Email, etc.
   */
  getDoctorAccounts: async () => {
    try {
      const response = await axiosInstance.get('/superadmin/users', {
        params: { roleName: 'Doctor' },
      });
      const data = response.data;
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
      return list;
    } catch (err) {
      // If server does not filter by roleName, fetch all and filter
      if (err.response?.status === 400 || err.response?.status === 404) {
        const fallback = await axiosInstance.get('/superadmin/users');
        const list = Array.isArray(fallback.data?.data)
          ? fallback.data.data
          : Array.isArray(fallback.data)
          ? fallback.data
          : [];
        return list.filter((u) => {
          const r = String(u.RoleName || u.roleName || u.role || '').toLowerCase();
          return r === 'doctor';
        });
      }
      throw err;
    }
  },
};

export default doctorProfileService;
