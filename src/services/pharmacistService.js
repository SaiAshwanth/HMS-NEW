import axiosInstance from '../axios/axios.js';

/**
 * Service for CareSphere HIMS Pharmacist APIs
 * Base URL: http://192.168.0.105:5000/api/v1
 *
 * Implements:
 * 1. Accounts & Login:
 *    - POST /pharmacist-auth/register (SuperAdmin: creates login account -> returns UserId)
 *    - POST /pharmacist-auth/login (Public: login -> returns { token, user })
 * 2. Pharmacist Self Portal:
 *    - GET /pharmacist-profile (Pharmacist: read-only own profile)
 * 3. SuperAdmin Management by userId:
 *    - POST /superadmin/pharmacists (SuperAdmin: create profile with userId in body -> returns PharmacistId)
 *    - PUT /superadmin/pharmacists (SuperAdmin: update profile with userId in body)
 * 4. SuperAdmin Management by PharmacistId:
 *    - GET /superadmin/pharmacists (SuperAdmin: list pharmacists array)
 *    - GET /superadmin/pharmacists/:pharmacistId (SuperAdmin: get details by PharmacistId in URL)
 *    - PUT /superadmin/pharmacists/:pharmacistId (SuperAdmin: update name, phone, email by PharmacistId in URL)
 */

/**
 * Helper to extract standardized API errors and field validation maps
 * Backend sends 422 validation errors with: errors: [{ field, message }]
 */
export const extractPharmacistApiError = (error, defaultMsg = 'An unexpected error occurred.') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  let message = data?.message || data?.Message || error?.message || defaultMsg;

  // Specific status message overrides if backend message is generic or absent
  if (status === 401 && (!data?.message || data.message === 'Unauthorized')) {
    message = 'Authentication required. Please log in with authorized credentials.';
  } else if (status === 403 && (!data?.message || data.message === 'Forbidden')) {
    message = 'Access forbidden: Only SuperAdmin users can perform this administrative action.';
  } else if (status === 404 && (!data?.message || data.message === 'Not Found')) {
    message = 'Pharmacist account or profile not found (HTTP 404).';
  } else if (status === 409 && (!data?.message || data.message === 'Conflict')) {
    message = 'Account or profile already exists (HTTP 409 conflict).';
  } else if (status === 422 && (!data?.message || data.message === 'Unprocessable Entity')) {
    message = 'Validation failed. Please correct the highlighted form errors.';
  } else if (status === 423) {
    message = data?.message || 'This pharmacist account is currently locked (HTTP 423).';
  }

  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    data.errors.forEach((err) => {
      if (err?.field) {
        fieldErrors[err.field] = err.message;
      }
    });
  }

  return {
    status,
    message,
    fieldErrors,
    raw: data,
  };
};

/**
 * Validates that shift times follow HH:mm 24-hour format and that end time > start time
 */
export const validateShiftTimes = (startTime, endTime) => {
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  if (!timeRegex.test(startTime)) {
    return { valid: false, error: 'Start time must be in HH:mm 24-hour format (e.g., 09:00)' };
  }
  if (!timeRegex.test(endTime)) {
    return { valid: false, error: 'End time must be in HH:mm 24-hour format (e.g., 17:00)' };
  }

  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const startTotalMinutes = startH * 60 + startM;
  const endTotalMinutes = endH * 60 + endM;

  if (endTotalMinutes <= startTotalMinutes) {
    return { valid: false, error: 'Shift end time must be later than start time.' };
  }

  return { valid: true };
};

export const pharmacistService = {
  /**
   * 1. Create pharmacist login account
   * POST /pharmacist-auth/register
   * Auth: SuperAdmin
   * @param {Object} accountData - { username, email, password }
   * @returns {Promise<{ userId: number|string, raw: Object }>}
   */
  registerPharmacistAccount: async ({ username, email, password }) => {
    const payload = {
      username: username?.trim(),
      email: email?.trim(),
      password,
    };
    const response = await axiosInstance.post('/pharmacist-auth/register', payload);
    const data = response.data;
    const innerData = data?.data || data;

    // Capture User ID (never conflate with PharmacistId)
    const userId = innerData?.UserId ?? innerData?.userId ?? innerData?.id;
    return {
      userId,
      message: data?.message || 'Pharmacist account created successfully.',
      raw: data,
    };
  },

  /**
   * 2. Create pharmacist profile
   * POST /superadmin/pharmacists
   * Auth: SuperAdmin
   * Body: { userId, firstName, lastName, phone, shiftStartTime, shiftEndTime }
   * Returns: 201 with PharmacistId
   * @param {Object} profileData
   * @returns {Promise<{ pharmacistId: number|string, raw: Object }>}
   */
  createPharmacistProfile: async ({
    userId,
    firstName,
    lastName,
    phone,
    shiftStartTime,
    shiftEndTime,
  }) => {
    // Client-side time validation
    const timeCheck = validateShiftTimes(shiftStartTime, shiftEndTime);
    if (!timeCheck.valid) {
      const err = new Error(timeCheck.error);
      err.fieldErrors = { shiftEndTime: timeCheck.error };
      err.status = 422;
      throw err;
    }

    const payload = {
      userId: Number(userId),
      firstName: firstName?.trim(),
      lastName: lastName?.trim() || null,
      phone: phone?.trim(),
      shiftStartTime: shiftStartTime?.trim(),
      shiftEndTime: shiftEndTime?.trim(),
    };

    const response = await axiosInstance.post('/superadmin/pharmacists', payload);
    const data = response.data;
    const innerData = data?.data || data;

    const pharmacistId = innerData?.PharmacistId ?? innerData?.pharmacistId ?? innerData?.id;
    return {
      pharmacistId,
      message: data?.message || 'Pharmacist profile created successfully.',
      raw: data,
    };
  },

  /**
   * 3. Update pharmacist profile by userId
   * PUT /superadmin/pharmacists
   * Auth: SuperAdmin
   * Body: { userId, firstName, lastName, phone, shiftStartTime, shiftEndTime }
   */
  updatePharmacistProfileByUserId: async ({
    userId,
    firstName,
    lastName,
    phone,
    shiftStartTime,
    shiftEndTime,
  }) => {
    const timeCheck = validateShiftTimes(shiftStartTime, shiftEndTime);
    if (!timeCheck.valid) {
      const err = new Error(timeCheck.error);
      err.fieldErrors = { shiftEndTime: timeCheck.error };
      err.status = 422;
      throw err;
    }

    const payload = {
      userId: Number(userId),
      firstName: firstName?.trim(),
      lastName: lastName !== undefined && lastName !== null ? lastName.trim() : null,
      phone: phone?.trim(),
      shiftStartTime: shiftStartTime?.trim(),
      shiftEndTime: shiftEndTime?.trim(),
    };

    const response = await axiosInstance.put('/superadmin/pharmacists', payload);
    return response.data;
  },

  /**
   * 4. List pharmacists
   * GET /superadmin/pharmacists
   * Auth: SuperAdmin
   * Returns: array of { PharmacistId, UserId, Username, Email, FirstName, LastName, Phone, IsActive }
   */
  getPharmacists: async () => {
    const response = await axiosInstance.get('/superadmin/pharmacists');
    const data = response.data;
    const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    return {
      pharmacists: list,
      message: data?.message || `${list.length} pharmacist(s) retrieved.`,
      raw: data,
    };
  },

  /**
   * 5. Get one pharmacist details
   * GET /superadmin/pharmacists/:pharmacistId
   * Auth: SuperAdmin
   * @param {string|number} pharmacistId - Must be PharmacistId in the URL
   */
  getPharmacistById: async (pharmacistId) => {
    if (!pharmacistId) {
      throw new Error('PharmacistId is required to fetch pharmacist details.');
    }
    const response = await axiosInstance.get(`/superadmin/pharmacists/${encodeURIComponent(pharmacistId)}`);
    const data = response.data;
    const pharmacist = data?.data || data;
    return {
      pharmacist,
      message: data?.message,
      raw: data,
    };
  },

  /**
   * 6. Update pharmacist name, phone, email by PharmacistId
   * PUT /superadmin/pharmacists/:pharmacistId
   * Auth: SuperAdmin
   * Body: { firstName, lastName, phone, email }
   */
  updatePharmacistByPharmacistId: async (pharmacistId, { firstName, lastName, phone, email }) => {
    if (!pharmacistId) {
      throw new Error('PharmacistId is required in URL to update pharmacist.');
    }
    const payload = {
      firstName: firstName?.trim(),
      lastName: lastName !== undefined && lastName !== null ? lastName.trim() : null,
      phone: phone?.trim(),
      email: email ? email.trim() : null,
    };

    const response = await axiosInstance.put(
      `/superadmin/pharmacists/${encodeURIComponent(pharmacistId)}`,
      payload
    );
    return response.data;
  },

  /**
   * 7. Pharmacist get own profile (read-only)
   * GET /pharmacist-profile
   * Auth: Pharmacist
   * Returns: { PharmacistId, UserId, FirstName, LastName, Phone, ShiftStartTime, ShiftEndTime }
   */
  getMyProfile: async () => {
    const response = await axiosInstance.get('/pharmacist-profile');
    const data = response.data;
    const profile = data?.data || data;
    return {
      profile,
      message: data?.message || 'Profile loaded.',
      raw: data,
    };
  },
};

export default pharmacistService;
