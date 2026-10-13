import axiosInstance from '../axios/axios.js';

/**
 * Doctor Availability API Service
 * Integrates all 4 documented endpoints under /doctor-availability
 *
 * Permissions:
 * - View availability: Any signed-in user (SuperAdmin, Admin, Doctor, Pharmacist, Patient)
 * - Create / Update / Delete availability: SuperAdmin or Admin only
 */

export const extractAvailabilityError = (error, defaultMsg = 'An unexpected error occurred.') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const message = data?.message || data?.Message || error?.message || defaultMsg;
  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    data.errors.forEach((err) => {
      if (err?.field) {
        fieldErrors[err.field] = err.message;
      }
    });
  }
  return { status, message, fieldErrors, raw: data };
};

export const doctorAvailabilityService = {
  /**
   * 8. Get doctor availability
   * GET /doctor-availability/:doctorId
   * @param {string|number} doctorId
   * @returns {Promise<Array>} List of availability slots
   */
  getDoctorAvailability: async (doctorId) => {
    const response = await axiosInstance.get(`/doctor-availability/${encodeURIComponent(doctorId)}`);
    const data = response.data;
    // API returns { success: true, message: '...', data: [...] }
    return Array.isArray(data?.data) ? data.data : [];
  },

  /**
   * 9. Create availability
   * POST /doctor-availability
   * @param {Object} payload - { doctorId, dayOfWeek, startTime, endTime, slotMinutes, consultationFee }
   * @returns {Promise<Object>}
   */
  createDoctorAvailability: async ({
    doctorId,
    dayOfWeek,
    startTime,
    endTime,
    slotMinutes,
    consultationFee,
  }) => {
    const numDoctorId = Number(doctorId);
    if (!Number.isFinite(numDoctorId) || numDoctorId <= 0) {
      throw new Error(`Invalid DoctorId (${doctorId}). Availability schedule creation requires a valid backend database DoctorId.`);
    }

    const response = await axiosInstance.post('/doctor-availability', {
      doctorId: numDoctorId,
      dayOfWeek: String(dayOfWeek).trim(),
      startTime: String(startTime).trim(),
      endTime: String(endTime).trim(),
      slotMinutes: Number(slotMinutes),
      consultationFee: Number(Number(consultationFee).toFixed(2)),
    });
    return response.data;
  },

  /**
   * 10. Update availability
   * PUT /doctor-availability/:availabilityId
   * @param {string|number} availabilityId
   * @param {Object} payload - { doctorId?, dayOfWeek, startTime, endTime, slotMinutes, consultationFee }
   * @returns {Promise<Object>}
   */
  updateDoctorAvailability: async (
    availabilityId,
    { doctorId, dayOfWeek, startTime, endTime, slotMinutes, consultationFee }
  ) => {
    const payload = {
      dayOfWeek: String(dayOfWeek).trim(),
      startTime: String(startTime).trim(),
      endTime: String(endTime).trim(),
      slotMinutes: Number(slotMinutes),
      consultationFee: Number(Number(consultationFee).toFixed(2)),
    };

    if (doctorId !== undefined && doctorId !== null && doctorId !== '') {
      const numDocId = Number(doctorId);
      if (Number.isFinite(numDocId) && numDocId > 0) {
        payload.doctorId = numDocId;
      }
    }

    const response = await axiosInstance.put(
      `/doctor-availability/${encodeURIComponent(availabilityId)}`,
      payload
    );
    return response.data;
  },

  /**
   * 11. Delete availability
   * DELETE /doctor-availability/:availabilityId
   * @param {string|number} availabilityId
   * @returns {Promise<Object>}
   */
  deleteDoctorAvailability: async (availabilityId) => {
    const response = await axiosInstance.delete(
      `/doctor-availability/${encodeURIComponent(availabilityId)}`
    );
    return response.data;
  },
};

export default doctorAvailabilityService;
