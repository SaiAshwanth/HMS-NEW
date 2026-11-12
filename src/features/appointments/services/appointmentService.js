import axiosInstance from '../../../axios/axios';

/**
 * Service for public Landing Page Appointment Booking
 * Spec: POST {baseUrl}/patient-appointments/book-from-landing
 * Public endpoint: does not require authorization headers (skipAuth: true).
 */
export const bookAppointmentFromLanding = async (formData) => {
  const cleanPhone = String(formData.phone || '').replace(/\D/g, '').slice(0, 10);

  // Prepare full payload with date, slot, and blood group variants
  const dateTimeStr = String(formData.appointmentDateTime || '').trim();
  const dateStr = String(formData.appointmentDate || dateTimeStr.split('T')[0] || '').trim();
  const timeSlotStr = formData.timeSlot || dateTimeStr.split('T')[1] || '';

  const payload = {
    fullName: String(formData.fullName || '').trim().slice(0, 150),
    email: String(formData.email || '').trim().toLowerCase().slice(0, 150),
    phone: cleanPhone,
    dateOfBirth: String(formData.dateOfBirth || '').trim() || '1995-01-01',
    gender: ['Male', 'Female', 'Other'].includes(formData.gender)
      ? formData.gender
      : 'Male',
    bloodGroup: formData.bloodGroup || 'O+',
    blood_group: formData.bloodGroup || 'O+',
    doctorId: Number(formData.doctorId),
    appointmentDateTime: dateTimeStr,
    appointmentDate: dateStr,
    timeSlot: timeSlotStr,
    specialization: formData.specialization || formData.specialty || '',
    department: formData.department || formData.specialization || formData.specialty || '',
    reason: formData.reason ? String(formData.reason).trim().slice(0, 500) : null,
  };

  const executeBooking = async () => {
    const response = await axiosInstance.post(
      '/patient-appointments/book-from-landing',
      payload,
      {
        skipAuth: true,
        headers: {
          'Content-Type': 'application/json',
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
  };

  try {
    return await executeBooking();
  } catch (firstErr) {
    const firstMsg = String(firstErr.response?.data?.message || firstErr.message || '').toLowerCase();
    const isPatientDbConstraint =
      firstMsg.includes('patients') ||
      firstMsg.includes('blood_group') ||
      firstMsg.includes('cannot insert the value null');

    // Only attempt inline patient registration if the database specifically complained about missing patient record
    if (isPatientDbConstraint) {
      try {
        const autoUsername = `pat_${cleanPhone}`;
        const autoPassword = `Patient@${cleanPhone}!`;
        await axiosInstance.post(
          '/patient-auth/register',
          {
            username: autoUsername,
            password: autoPassword,
            email: String(formData.email || '').trim().toLowerCase(),
            fullName: String(formData.fullName || '').trim(),
            firstname: String(formData.fullName || '').trim(),
            gender: ['Male', 'Female', 'Other'].includes(formData.gender) ? formData.gender : 'Male',
            dateOfBirth: String(formData.dateOfBirth || '').trim() || '1995-01-01',
            phone: cleanPhone,
            address: 'Hospital Outpatient Visitor',
            bloodGroup: formData.bloodGroup || 'O+',
            relativeName: String(formData.fullName || 'Attendant').trim(),
            relativeRelationship: 'Self',
            relativePhone: cleanPhone,
          },
          {
            skipAuth: true,
            headers: { 'Content-Type': 'application/json' },
            timeout: 6000,
          }
        );
        return await executeBooking();
      } catch {
        // If registration also fails, proceed to surface original error
      }
    }

    const status = firstErr.response?.status;
    const errorData = firstErr.response?.data;
    const isTimeout =
      firstErr.isTimeout ||
      firstErr.code === 'ECONNABORTED' ||
      /timeout/i.test(firstErr.message || '');
    const isNetworkError =
      firstErr.isNetworkError ||
      firstErr.message === 'Network Error' ||
      firstErr.code === 'ERR_NETWORK' ||
      (!firstErr.response && !status);

    let displayMessage =
      errorData?.message ||
      errorData?.error ||
      (typeof errorData === 'string' ? errorData : null);

    if (!displayMessage) {
      if (isTimeout) {
        displayMessage = `Server timeout: The hospital backend server took too long to respond.`;
      } else if (isNetworkError) {
        displayMessage = `Unable to connect to hospital server. Please verify backend service status.`;
      } else {
        displayMessage = firstErr.message || 'Unable to reserve appointment at this time. Please try again.';
      }
    }

    // Construct a rich error object
    const bookingError = new Error(displayMessage);
    bookingError.status = status;
    bookingError.errors = errorData?.errors || [];
    bookingError.serverData = errorData;
    bookingError.isSlotConflict = status === 409;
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
