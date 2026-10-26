import axiosInstance from '../../../axios/axios';

/**
 * Converts any time string (e.g. "09:00 AM", "2:00 PM", "14:00") into 24-hour HH:mm format.
 * Backend requires 24-hour format: "09:00", "14:00".
 */
export const to24Hour = (timeStr) => {
  if (!timeStr) return '09:00';
  const trimmed = timeStr.trim();

  // If already standard 24-hour "HH:mm"
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(trimmed)) {
    return trimmed;
  }

  // Handle "h:mm AM/PM" or "hh:mm AM/PM"
  const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return trimmed;

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const meridian = match[3] ? match[3].toUpperCase() : null;

  if (meridian === 'PM' && hours < 12) hours += 12;
  if (meridian === 'AM' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${minutes}`;
};

/**
 * Converts a 24-hour "HH:mm" time string into 12-hour "hh:mm AM/PM" for friendly display.
 */
export const to12Hour = (timeStr) => {
  if (!timeStr) return '';
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return timeStr;

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const meridian = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;

  return `${String(hours).padStart(2, '0')}:${minutes} ${meridian}`;
};

/**
 * Normalizes AvailableDays from text "Mon,Tue,Wed" or array into an array of day codes.
 */
export const normalizeAvailableDays = (days) => {
  if (!days) return [];
  if (Array.isArray(days)) return days.map((d) => String(d).trim()).filter(Boolean);
  if (typeof days === 'string') {
    return days
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * Parses ShiftTime (e.g. "09:00-14:00") into start and end 24-hour time strings.
 */
export const parseShiftTime = (shiftTimeStr) => {
  if (!shiftTimeStr || typeof shiftTimeStr !== 'string') {
    return { opdStartTime: '09:00', opdEndTime: '14:00' };
  }
  const parts = shiftTimeStr.split('-');
  return {
    opdStartTime: parts[0] ? to24Hour(parts[0].trim()) : '09:00',
    opdEndTime: parts[1] ? to24Hour(parts[1].trim()) : '14:00',
  };
};

export const doctorService = {
  /**
   * 1. Doctor Login
   * POST /doctor-auth/login
   * Returns: data: { token, user }
   */
  login: async (usernameOrEmail, password) => {
    try {
      const response = await axiosInstance.post('/doctor-auth/login', {
        usernameOrEmail: String(usernameOrEmail).trim(),
        password: String(password),
      });

      const json = response.data;
      const data = json.data || {};
      const token = data.token || data.accessToken;
      const user = data.user || data.doctor || {};

      if (token) {
        // Persist token in sessionStorage specifically for doctor
        sessionStorage.setItem('doctorToken', token);
        sessionStorage.setItem('authToken', token);
        sessionStorage.setItem('doctorUser', JSON.stringify(user));

        return {
          success: true,
          token,
          user,
          message: json.message || 'Doctor login successful',
        };
      } else {
        throw new Error(json.message || 'Invalid username/email or password');
      }
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 401) {
          throw new Error('Invalid username/email or password.');
        }
        if (status === 403) {
          throw new Error('Doctor account is inactive. Please contact hospital administration.');
        }
        if (status === 423) {
          throw new Error('Doctor account is locked. Please contact IT support.');
        }
        if (status === 422) {
          const firstErr = data?.errors?.[0]?.message;
          throw new Error(firstErr || data?.message || 'Validation failed.');
        }
        throw new Error(data?.message || data?.Message || `Login failed (HTTP ${status})`);
      }
      throw new Error(error.message || 'Unable to connect to doctor authentication server.');
    }
  },

  /**
   * 2. View My Profile
   * GET /doctor-profile
   * Auth: Doctor token
   * Returns: The doctor's profile: DoctorId, name, gender, phone, email, qualification,
   * specialization, experience, ConsultationFee, AvailableDays, ShiftTime, OpdCabin, DutyStatus, RegistrationNumber.
   */
  getProfile: async () => {
    try {
      const response = await axiosInstance.get('/doctor-profile');
      const json = response.data;
      const raw = json.data || json;

      // Extract and normalize fields based on API contract
      const { opdStartTime, opdEndTime } = parseShiftTime(raw.ShiftTime || raw.shiftTime);
      const availableDays = normalizeAvailableDays(raw.AvailableDays || raw.availableDays);

      const rawFirst = raw.FirstName || raw.firstName || '';
      const rawLast = raw.LastName || raw.lastName || '';
      const fullName = (raw.name || `${rawFirst} ${rawLast}`).trim();
      const nameParts = fullName.split(' ');
      const firstName = rawFirst || nameParts[0] || '';
      const lastName = rawLast || nameParts.slice(1).join(' ') || '';

      const normalizedProfile = {
        doctorId: raw.DoctorId ?? raw.doctorId ?? raw.id ?? null,
        name: fullName || 'Physician',
        firstName,
        lastName,
        gender: raw.Gender || raw.gender || 'Male',
        phone: raw.Phone || raw.phone || '',
        email: raw.Email || raw.email || '',
        qualificationDegree: raw.QualificationDegree || raw.qualification || raw.qualificationDegree || '',
        specialization: raw.Specialization || raw.specialization || 'Cardiology',
        department: raw.Specialization || raw.specialization || 'Cardiology',
        yearsOfExperience: Number(raw.YearsOfExperience ?? raw.experience ?? raw.yearsOfExperience ?? 0),
        consultationFee: Number(raw.ConsultationFee ?? raw.consultationFee ?? 0),
        availableDays,
        opdStartTime: raw.opdStartTime ? to24Hour(raw.opdStartTime) : opdStartTime,
        opdEndTime: raw.opdEndTime ? to24Hour(raw.opdEndTime) : opdEndTime,
        shiftTime: raw.ShiftTime || `${opdStartTime}-${opdEndTime}`,
        opdCabin: raw.OpdCabin || raw.opdCabin || '',
        roomNumber: raw.OpdCabin || raw.opdCabin || '',
        dutyStatus: raw.DutyStatus || raw.dutyStatus || 'On Duty',
        status: raw.DutyStatus || raw.dutyStatus || 'Available (OPD)',
        registrationNumber: raw.RegistrationNumber || raw.registrationNumber || '',
        username: raw.username || raw.Username || '',
        avatar: raw.avatar || '/assets/doctor-profile.png',
      };

      return {
        success: true,
        data: normalizedProfile,
        raw,
      };
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 401) {
          throw new Error('Authentication expired. Please log in again.');
        }
        if (status === 404) {
          throw new Error('Doctor profile record was not found on the server.');
        }
        throw new Error(data?.message || data?.Message || `Failed to fetch profile (HTTP ${status})`);
      }
      throw error;
    }
  },

  /**
   * 3. Update My Profile
   * PUT /doctor-profile
   * Auth: Doctor token
   * Rules: Send the whole form: a field left out is saved as empty.
   */
  updateProfile: async (formData) => {
    try {
      // Build body according to API contract (case-sensitive field names)
      const payload = {
        firstName: String(formData.firstName || '').trim(),
        lastName: String(formData.lastName || '').trim(),
        gender: formData.gender || 'Male',
        specialization: String(formData.specialization || '').trim(),
        yearsOfExperience: Number(formData.yearsOfExperience ?? formData.experienceYears ?? 0),
        qualificationDegree: String(formData.qualificationDegree || formData.qualification || '').trim(),
        phone: String(formData.phone || '').trim(),
        email: String(formData.email || '').trim(),
        consultationFee: Number(formData.consultationFee ?? 0),
        availableDays: normalizeAvailableDays(formData.availableDays),
        opdStartTime: to24Hour(formData.opdStartTime || '09:00'),
        opdEndTime: to24Hour(formData.opdEndTime || '14:00'),
        opdCabin: String(formData.opdCabin || formData.roomNumber || '').trim(),
        dutyStatus: String(formData.dutyStatus || formData.status || 'On Duty').trim(),
        registrationNumber: String(formData.registrationNumber || '').trim(),
      };

      const response = await axiosInstance.put('/doctor-profile', payload);
      return {
        success: true,
        data: response.data?.data || payload,
        message: response.data?.message || 'Doctor profile updated successfully',
      };
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 401) {
          throw new Error('Session expired. Please log in again.');
        }
        if (status === 409) {
          throw new Error(data?.message || 'Email or phone number is already registered to another user.');
        }
        if (status === 422) {
          const validationError = new Error(data?.message || 'Validation failed for one or more fields.');
          validationError.errors = data?.errors || [];
          throw validationError;
        }
        throw new Error(data?.message || data?.Message || `Update failed (HTTP ${status})`);
      }
      throw error;
    }
  },

  /**
   * 4. Super Admin Doctor Registration (For completeness)
   * POST /doctor-auth/register
   * Auth: SuperAdmin token
   */
  registerDoctor: async (formData) => {
    const payload = {
      firstName: String(formData.firstName || '').trim(),
      lastName: String(formData.lastName || '').trim(),
      gender: formData.gender || 'Male',
      specialization: String(formData.specialization || '').trim(),
      yearsOfExperience: Number(formData.yearsOfExperience || 0),
      qualificationDegree: String(formData.qualificationDegree || '').trim(),
      phone: String(formData.phone || '').trim(),
      email: String(formData.email || '').trim(),
      consultationFee: Number(formData.consultationFee || 0),
      availableDays: normalizeAvailableDays(formData.availableDays),
      opdStartTime: to24Hour(formData.opdStartTime || '09:00'),
      opdEndTime: to24Hour(formData.opdEndTime || '14:00'),
      opdCabin: String(formData.opdCabin || '').trim(),
      dutyStatus: String(formData.dutyStatus || 'On Duty').trim(),
      registrationNumber: String(formData.registrationNumber || '').trim(),
      username: String(formData.username || '').trim(),
      password: String(formData.password || ''),
    };

    const response = await axiosInstance.post('/doctor-auth/register', payload);
    return response.data;
  },

  /**
   * 5. Super Admin Doctor Management Endpoints
   */
  getAllDoctorProfiles: async () => {
    const response = await axiosInstance.get('/doctor-profiles');
    return response.data;
  },

  getDoctorProfileByKey: async (key) => {
    const response = await axiosInstance.get(`/doctor-profiles/${key}`);
    return response.data;
  },

  updateDoctorProfileByKey: async (key, formData) => {
    const response = await axiosInstance.put(`/doctor-profiles/${key}`, formData);
    return response.data;
  },

  deleteDoctorProfileByKey: async (key) => {
    const response = await axiosInstance.delete(`/doctor-profiles/${key}`);
    return response.data;
  },

  /**
   * Sign Out Doctor
   */
  logout: () => {
    sessionStorage.removeItem('doctorToken');
    sessionStorage.removeItem('doctorUser');
    // If authToken belongs to doctor, clear it as well
    sessionStorage.removeItem('authToken');
  },

  /**
   * Check if doctor is logged in
   */
  hasDoctorToken: () => {
    return Boolean(sessionStorage.getItem('doctorToken') || sessionStorage.getItem('authToken'));
  },
};

export default doctorService;
