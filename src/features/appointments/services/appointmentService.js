import axiosInstance from '../../../axios/axios';

/**
 * Service for public Landing Page Appointment Booking
 * Spec: POST {baseUrl}/patient-appointments/book-from-landing
 * Public endpoint: does not require authorization headers (skipAuth: true).
 */
export const bookAppointmentFromLanding = async (formData) => {
  // Normalize & sanitize payload according to backend validation rules
  const payload = {
    fullName: String(formData.fullName || '').trim().slice(0, 150),
    email: String(formData.email || '').trim().toLowerCase().slice(0, 150),
    phone: String(formData.phone || '').trim().slice(0, 20),
    dateOfBirth: String(formData.dateOfBirth || '').trim(),
    gender: ['Male', 'Female', 'Other'].includes(formData.gender)
      ? formData.gender
      : 'Male',
    doctorId: Number(formData.doctorId),
    appointmentDateTime: String(formData.appointmentDateTime || '').trim(),
    reason: formData.reason ? String(formData.reason).trim().slice(0, 500) : null,
  };

  try {
    const response = await axiosInstance.post(
      '/patient-appointments/book-from-landing',
      payload,
      {
        skipAuth: true,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    const status = error.response?.status;
    const errorData = error.response?.data;

    let displayMessage =
      errorData?.message ||
      error.message ||
      'Unable to reserve appointment at this time. Please try again.';

    // Construct a rich error object
    const bookingError = new Error(displayMessage);
    bookingError.status = status;
    bookingError.errors = errorData?.errors || [];
    bookingError.serverData = errorData;
    bookingError.isSlotConflict = status === 409;
    bookingError.isValidationError = status === 422;

    throw bookingError;
  }
};

export default {
  bookAppointmentFromLanding,
};
