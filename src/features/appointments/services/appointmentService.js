import axiosInstance from '../../../axios/axios';

/**
 * Service for public Landing Page Appointment Booking
 * Spec: POST {baseUrl}/patient-appointments/book-from-landing
 * Public endpoint: does not require authorization headers (skipAuth: true).
 */
// export const bookAppointmentFromLanding = async (formData) => {
//   const cleanPhone = String(formData.phone || '').replace(/\D/g, '').slice(0, 10);

//   // 1. Ensure patient record exists in backend DB (HIMS.dbo.patients)
//   // When a new patient books from the landing page, the backend's book-from-landing handler
//   // attempts an inline insert into patients table without blood_group, triggering SQL Server error:
//   // "Cannot insert the value NULL into column 'blood_group', table 'HIMS.dbo.patients'".
//   // Calling /patient-auth/register ensures the patient record exists in the DB first.
//   // If the patient is already registered, this returns 409, which is safely handled.
//   try {
//     const autoUsername = `pat_${cleanPhone}`;
//     const autoPassword = `Patient@${cleanPhone}!`;
//     await axiosInstance?.post(
//       '/patient-auth/register',
//       {
//         username: autoUsername,
//         password: autoPassword,
//         email: String(formData.email || '').trim().toLowerCase(),
//         fullName: String(formData.fullName || '').trim(),
//         gender: ['Male', 'Female', 'Other'].includes(formData.gender) ? formData.gender : 'Male',
//         dateOfBirth: String(formData.dateOfBirth || '').trim() || '1995-01-01',
//         phone: cleanPhone,
//         address: 'Hospital Outpatient Visitor',
//         bloodGroup: 'O+',
//         relativeName: String(formData.fullName || 'Attendant').trim(),
//         relativeRelationship: 'Self',
//         relativePhone: cleanPhone,
//       },
//       {
//         skipAuth: true,
//         headers: { 'Content-Type': 'application/json' },
//         timeout: 8000,
//       }
//     );
//   } catch (regErr) {
//     // 409: patient already registered in DB (normal for returning patients).
//     // Any other error is non-fatal: proceed to call booking endpoint.
//   }

//   // 2. Book appointment via POST /patient-appointments/book-from-landing
//   // Note: bloodGroup is excluded from the appointment booking payload per backend specification.
//   const payload = {
//     fullName: String(formData.fullName || '').trim().slice(0, 150),
//     email: String(formData.email || '').trim().toLowerCase().slice(0, 150),
//     phone: cleanPhone,
//     dateOfBirth: String(formData.dateOfBirth || '').trim(),
//     gender: ['Male', 'Female', 'Other'].includes(formData.gender)
//       ? formData.gender
//       : 'Male',
//     doctorId: Number(formData.doctorId),
//     appointmentDateTime: String(formData.appointmentDateTime || '').trim(),
//     reason: formData.reason ? String(formData.reason).trim().slice(0, 500) : null,
//   };

//   try {
//     const response = await axiosInstance.post(
//       '/patient-appointments/book-from-landing',
//       payload,
//       {
//         skipAuth: true,
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       }
//     );

//     return response.data;
//   } catch (error) {
//     const status = error.response?.status;
//     const errorData = error.response?.data;

//     let displayMessage =
//       errorData?.message ||
//       error.message ||
//       'Unable to reserve appointment at this time. Please try again.';

//     // Construct a rich error object
//     const bookingError = new Error(displayMessage);
//     bookingError.status = status;
//     bookingError.errors = errorData?.errors || [];
//     bookingError.serverData = errorData;
//     bookingError.isSlotConflict = status === 409;
//     bookingError.isValidationError = status === 422;
//     bookingError.isServerError = status === 500 || !status;

//     throw bookingError;
//   }
// };

export const bookAppointmentFromLanding = async (formData) => {
  const cleanPhone = String(formData.phone || '')
    .replace(/\D/g, '')
    .slice(0, 10);

  // 1. Ensure patient record exists
  try {
    const autoUsername = `pat_${cleanPhone}`;
    const autoPassword = `Patient@${cleanPhone}!`;

    await axiosInstance?.post(
      '/patient-auth/register',
      {
        username: autoUsername,
        password: autoPassword,
        email: String(formData.email || '').trim().toLowerCase(),
        fullName: String(formData.fullName || '').trim(),
        gender: ['Male', 'Female', 'Other'].includes(formData.gender)
          ? formData.gender
          : 'Male',
        dateOfBirth: String(formData.dateOfBirth || '').trim() || '1995-01-01',
        phone: cleanPhone,
        address: 'Hospital Outpatient Visitor',
        bloodGroup: 'O+',
        relativeName: String(formData.fullName || 'Attendant').trim(),
        relativeRelationship: 'Self',
        relativePhone: cleanPhone,
      },
      {
        skipAuth: true,
        headers: { 'Content-Type': 'application/json' },
        timeout: 8000,
      }
    );
  } catch (regErr) {
    // Continue if patient already exists or registration fails.
  }

  // 2. Prepare appointment payload
  const payload = {
    fullName: String(formData.fullName || '').trim().slice(0, 150),
    email: String(formData.email || '').trim().toLowerCase().slice(0, 150),
    phone: cleanPhone,
    dateOfBirth: String(formData.dateOfBirth || '').trim(),
    gender: ['Male', 'Female', 'Other'].includes(formData.gender)
      ? formData.gender
      : 'Male',
    doctorId: Number(formData.doctorId),
    appointmentDateTime: String(formData.appointmentDateTime || '').trim(),
    reason: formData.reason
      ? String(formData.reason).trim().slice(0, 500)
      : null,
  };

  try {
    // 3. First API call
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

    // 4. Call second API only when first API returns status 200
    if (response.status === 200) {
      const secondResponse = await axiosInstance.post(
        'https://w827bccp-5000.inc1.devtunnels.ms/api/v1/patient-appointments/book-from-landing',
        payload,
        {
          skipAuth: true,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        firstResponse: response.data,
        secondResponse: secondResponse.data,
      };
    }

    return response.data;

  } catch (error) {
    const status = error.response?.status;
    const errorData = error.response?.data;

    const displayMessage =
      errorData?.message ||
      error.message ||
      'Unable to reserve appointment at this time. Please try again.';

    const bookingError = new Error(displayMessage);
    bookingError.status = status;
    bookingError.errors = errorData?.errors || [];
    bookingError.serverData = errorData;
    bookingError.isSlotConflict = status === 409;
    bookingError.isValidationError = status === 422;
    bookingError.isServerError = status === 500 || !status;

    throw bookingError;
  }
};

export default {
  bookAppointmentFromLanding,
};
