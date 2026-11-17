import axiosInstance from '../../../axios/axios';

/**
 * Service for public Landing Page Appointment Booking
 * Spec: POST {baseUrl}/patient-appointments/book-from-landing
 * Public endpoint: does not require authorization headers (skipAuth: true).
 */
export const bookAppointmentFromLanding = async (formData) => {
  const cleanPhone = String(formData.phone || '').replace(/\D/g, '').slice(-10);
  const fullName = String(formData.fullName || '').trim().slice(0, 150);
  const dateOfBirth = String(formData.dateOfBirth || '').trim() || '1995-01-01';
  const gender = ['Male', 'Female', 'Other'].includes(formData.gender) ? formData.gender : 'Male';
  const bloodGroup = formData.bloodGroup || 'O+';
  const doctorId = Number(formData.doctorId) || 1;
  const rawDeptId = formData.departmentId ?? formData.DepartmentId ?? null;
  const departmentId = rawDeptId !== null && !isNaN(Number(rawDeptId)) ? Number(rawDeptId) : undefined;

  // Prepare appointment date and time (fallback to today if omitted)
  // Backend format requirement: YYYY-MM-DDTHH:mm (e.g. "2026-12-01T10:30")
  const todayStr = new Date().toISOString().split('T')[0];
  let dateTimeStr = String(formData.appointmentDateTime || '').trim();
  if (!dateTimeStr) {
    if (formData.appointmentDate && formData.timeSlot) {
      dateTimeStr = `${formData.appointmentDate}T${formData.timeSlot}`;
    } else {
      dateTimeStr = `${todayStr}T10:00`;
    }
  }

  // Direct single booking call to backend (Per 17 Nov Backend Specification)
  const payload = {
    fullName,
    phone: cleanPhone,
    dateOfBirth,
    gender,
    doctorId,
    appointmentDateTime: dateTimeStr,
  };

  if (formData.email && String(formData.email).trim()) {
    payload.email = String(formData.email).trim().toLowerCase().slice(0, 150);
  }

  if (departmentId) {
    payload.departmentId = departmentId;
  }

  if (formData.reason && String(formData.reason).trim()) {
    payload.reason = String(formData.reason).trim().slice(0, 500);
  }

  try {
    const response = await axiosInstance.post(
      '/patient-appointments/book-from-landing',
      payload,
      {
        skipAuth: true,
        headers: {
          'Content-Type': 'application/json',
          Authorization: '',
        },
        timeout: 10000,
      }
    );

    if (response.data && response.data.success === false) {
      const serverErr = new Error(response.data.message || 'Hospital system rejected appointment reservation.');
      serverErr.serverData = response.data;
      throw serverErr;
    }

    return response.data;
  } catch (error) {
    const status = error.response?.status;
    const errorData = error.response?.data;
    const isTimeout =
      error.isTimeout ||
      error.code === 'ECONNABORTED' ||
      /timeout/i.test(error.message || '');
    const isNetworkError =
      error.isNetworkError ||
      error.message === 'Network Error' ||
      error.code === 'ERR_NETWORK' ||
      (!error.response && !status);

    let displayMessage =
      errorData?.message ||
      errorData?.error ||
      (typeof errorData === 'string' ? errorData : null);

    if (status === 409) {
      displayMessage = errorData?.message || 'This consultation time slot is already booked or unavailable. Please pick an alternative time.';
    } else if (status === 404) {
      displayMessage = errorData?.message || 'Doctor is not available on this chosen date. Please select another consulting day.';
    } else if (status === 422) {
      displayMessage = errorData?.message || 'Invalid appointment details provided. Please review date and time formatting.';
    }

    if (!displayMessage) {
      if (isTimeout) {
        displayMessage = 'Server timeout: The hospital backend server took too long to respond.';
      } else if (isNetworkError) {
        displayMessage = 'Unable to connect to hospital server. Please verify backend service status.';
      } else {
        displayMessage = error.message || 'Unable to reserve appointment at this time. Please try again.';
      }
    }

    // Construct a rich error object
    const bookingError = new Error(displayMessage);
    bookingError.status = status;
    bookingError.errors = errorData?.errors || [];
    bookingError.serverData = errorData;
    bookingError.isSlotConflict = status === 409;
    bookingError.isDoctorUnavailable = status === 404;
    bookingError.isValidationError = status === 422;
    bookingError.isServerError = typeof status === 'number' && status >= 500 && status < 600;
    bookingError.isTimeout = isTimeout;
    bookingError.isNetworkError = isNetworkError;

    throw bookingError;
  }
};

export default {
  bookAppointmentFromLanding,
};
