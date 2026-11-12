import axiosInstance from '../../../axios/axios';

/**
 * Extract error message and inline validation errors from CareSphere API responses.
 * Error envelope: { success: false, message: "...", errors: [ { field: "...", message: "..." } ] }
 */
export const extractApiError = (error, defaultMessage = 'An error occurred. Please try again.') => {
  const status = error.response?.status;
  const data = error.response?.data;
  let message = data?.message || data?.Message || (typeof data === 'string' ? data : null) || error.message || defaultMessage;
  const fieldErrors = {};

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const errorStrings = [];
    data.errors.forEach((err) => {
      if (err?.field) {
        fieldErrors[err.field] = err.message;
        errorStrings.push(err.message);
      } else if (err?.message) {
        errorStrings.push(err.message);
      }
    });
    if (errorStrings.length > 0 && (!data?.message || data.message === 'Validation failed.')) {
      message = errorStrings.join('; ');
    }
  }

  if (status === 401) {
    message = data?.message || data?.Message || 'Invalid username/email or password.';
  } else if (status === 403) {
    message = data?.message || data?.Message || 'Your account is inactive or access is forbidden.';
  } else if (status === 423) {
    message = data?.message || data?.Message || 'Your account is locked. Please contact support.';
  } else if (status === 409) {
    message = data?.message || data?.Message || 'An account with these details already exists.';
  }

  if (!error.response && (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error'))) {
    message = 'Unable to connect to server. Please ensure the backend is running and reachable.';
  }

  const errObj = new Error(message);
  errObj.status = status;
  errObj.fieldErrors = fieldErrors;
  errObj.raw = data;
  return errObj;
};

/**
 * Date and Time display helper without timezone shift.
 * Backend returns AppointmentDateTime with 'Z' suffix, but values represent local hospital time.
 * We must never use new Date() timezone conversions that shift the hour/minute.
 */
export const formatAppointmentDateTime = (isoString) => {
  if (!isoString) return { date: '', time: '', display: '' };

  const clean = String(isoString).replace('Z', '').split('.')[0];
  const parts = clean.split('T');
  const datePart = parts[0] || '';
  const timePart = parts[1] || '';

  if (!timePart) {
    return {
      date: datePart,
      time: '',
      display: datePart,
      formatted: datePart
    };
  }

  // Convert HH:mm:ss to 12h display if desired, or keep clean 24h/12h
  const [hStr, mStr] = timePart.split(':');
  const hNum = parseInt(hStr, 10);
  const mNum = mStr || '00';
  let period = 'AM';
  let h12 = hNum;
  if (hNum >= 12) {
    period = 'PM';
    if (hNum > 12) h12 = hNum - 12;
  } else if (hNum === 0) {
    h12 = 12;
  }

  const timeFormatted12h = `${String(h12).padStart(2, '0')}:${mNum} ${period}`;
  const timeFormatted24h = `${hStr}:${mNum}`;

  return {
    date: datePart,
    time: timeFormatted12h,
    time24: timeFormatted24h,
    display: `${datePart} ${timeFormatted12h}`,
    rawDate: datePart,
    rawTime: timePart
  };
};

export const patientService = {
  /**
   * Step 1: Register Patient (Landing page self-registration: no token; SuperAdmin console: SuperAdmin token)
   * POST /patient-auth/register
   * Creates both the login account and the patient profile in a single call.
   */
  register: async (registrationData) => {
    try {
      const payload = {
        username: registrationData.username?.trim(),
        password: registrationData.password,
        email: registrationData.email?.trim(),
        fullName: registrationData.fullName?.trim(),
        gender: registrationData.gender,
        dateOfBirth: registrationData.dateOfBirth || registrationData.dob,
        phone: registrationData.phone?.trim(),
        address: registrationData.address?.trim(),
        bloodGroup: registrationData.bloodGroup && registrationData.bloodGroup !== 'Not Tested' ? registrationData.bloodGroup : null,
        allergies: registrationData.allergies ? (Array.isArray(registrationData.allergies) ? registrationData.allergies.join(', ') : registrationData.allergies) : null,
        relativeName: registrationData.relativeName?.trim(),
        relativeRelationship: registrationData.relativeRelationship?.trim() || registrationData.relationship?.trim(),
        relativePhone: registrationData.relativePhone?.trim(),
        department: registrationData.department || undefined,
        doctorId: registrationData.doctorId ? Number(registrationData.doctorId) : undefined,
        admissionType: registrationData.admissionType || undefined,
        chiefComplaint: registrationData.chiefComplaint || undefined
      };

      // Check if registration is performed by SuperAdmin console
      let isSuperAdmin = false;
      try {
        const rawUser = sessionStorage.getItem('authUser');
        const user = rawUser ? JSON.parse(rawUser) : null;
        isSuperAdmin = user?.role === 'super_admin' || user?.role === 'superadmin';
      } catch {}

      // For public self-registration, do not send Authorization header
      const config = isSuperAdmin ? {} : { skipAuth: true, headers: { Authorization: '' } };

      const response = await axiosInstance.post('/patient-auth/register', payload, config);
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Patient registration failed.');
    }
  },

  /**
   * Step 2: Login Patient (no token required)
   * POST /patient-auth/login
   * @param {Object} data { usernameOrEmail, password }
   */
  login: async ({ usernameOrEmail, password }) => {
    try {
      const response = await axiosInstance.post('/patient-auth/login', {
        usernameOrEmail: usernameOrEmail?.trim(),
        password
      }, { skipAuth: true, headers: { Authorization: '' } });
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Invalid username/email or password.');
    }
  },

  /**
   * Step 3: Get Patient Profile
   * GET /patient-profile
   * Auth: Patient Bearer token
   */
  getProfile: async () => {
    try {
      const response = await axiosInstance.get('/patient-profile');
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to fetch patient profile.');
    }
  },

  /**
   * Step 4: Update Patient Profile
   * PUT /patient-profile
   * Auth: Patient Bearer token
   * Body: fullName, gender, dateOfBirth, phone, email, address, bloodGroup, height, weight, allergies, relativeName, relativeRelationship, relativePhone
   */
  updateProfile: async (profileData) => {
    try {
      const fullName = (profileData.fullName || `${profileData.firstName || ''} ${profileData.lastName || ''}`.trim()) || '';
      const payload = {
        fullName,
        gender: profileData.gender || 'Male',
        dateOfBirth: profileData.dateOfBirth || profileData.dob,
        phone: profileData.phone?.trim() || '',
        email: profileData.email ? profileData.email.trim() : null,
        address: profileData.address?.trim() || '',
        bloodGroup: profileData.bloodGroup && profileData.bloodGroup !== 'Not Tested' ? profileData.bloodGroup : null,
        height: profileData.height !== undefined && profileData.height !== null && profileData.height !== '' ? Number(profileData.height) : null,
        weight: profileData.weight !== undefined && profileData.weight !== null && profileData.weight !== '' ? Number(profileData.weight) : null,
        allergies: profileData.allergies ? (Array.isArray(profileData.allergies) ? profileData.allergies.join(', ') : profileData.allergies) : null,
        relativeName: profileData.relativeName || profileData.emergencyName || null,
        relativeRelationship: profileData.relativeRelationship || profileData.emergencyRelation || null,
        relativePhone: profileData.relativePhone || profileData.emergencyPhone || null
      };

      const response = await axiosInstance.put('/patient-profile', payload);
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to update patient profile.');
    }
  },

  /**
   * Backward-compat: Registration now auto-creates profile.
   * If called, delegates to updateProfile.
   */
  createProfile: async (profileData) => {
    return patientService.updateProfile(profileData);
  },

  /**
   * Step 4: Book an Appointment
   * POST /api/v1/patient-appointments
   * @param {Object} bookingData { doctorId, appointmentDateTime, reason }
   */
  bookAppointment: async ({ doctorId, appointmentDateTime, reason }) => {
    try {
      const payload = {
        doctorId: Number(doctorId),
        appointmentDateTime, // Expected format: "YYYY-MM-DDTHH:mm"
        reason: reason?.trim() || ''
      };

      const response = await axiosInstance.post('/api/v1/patient-appointments', payload);
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to book appointment.');
    }
  },

  /**
   * Step 5: List My Appointments
   * GET /api/v1/patient-appointments
   */
  getAppointments: async () => {
    try {
      const response = await axiosInstance.get('/api/v1/patient-appointments');
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to fetch appointments.');
    }
  },

  /**
   * Step 6: Cancel an Appointment
   * PATCH /api/v1/patient-appointments/{appointmentId}/cancel
   * @param {number|string} appointmentId
   */
  cancelAppointment: async (appointmentId) => {
    try {
      const response = await axiosInstance.patch(`/api/v1/patient-appointments/${appointmentId}/cancel`);
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to cancel appointment.');
    }
  },

  /**
   * Step 8: Upload a Document
   * POST /api/v1/patient-documents (multipart/form-data)
   * @param {FormData} formData with keys: documentName, documentType, documentSource, file
   */
  uploadDocument: async (formData) => {
    try {
      const response = await axiosInstance.post('/api/v1/patient-documents', formData);
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to upload document.');
    }
  },

  /**
   * Step 9: List My Documents
   * GET /api/v1/patient-documents
   */
  getDocuments: async () => {
    try {
      const response = await axiosInstance.get('/api/v1/patient-documents');
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to fetch documents.');
    }
  },

  /**
   * Step 10: Get One Document's Details
   * GET /api/v1/patient-documents/{documentId}
   * @param {number|string} documentId
   */
  getDocumentDetails: async (documentId) => {
    try {
      const response = await axiosInstance.get(`/api/v1/patient-documents/${documentId}`);
      return response.data;
    } catch (error) {
      throw extractApiError(error, 'Failed to fetch document details.');
    }
  },

  /**
   * Step 11: View or Download Document File (blob)
   * GET /api/v1/patient-documents/{documentId}/download
   * @param {number|string} documentId
   * @param {string} fileName
   */
  downloadDocument: async (documentId, fileName = 'document') => {
    try {
      const response = await axiosInstance.get(`/api/v1/patient-documents/${documentId}/download`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: response.headers['content-type'] || 'application/octet-stream' });
      const objectUrl = window.URL.createObjectURL(blob);
      return { blob, objectUrl };
    } catch (error) {
      throw extractApiError(error, 'Failed to download document file.');
    }
  }
};

export default patientService;
