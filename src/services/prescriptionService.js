import axiosInstance from '../axios/axios.js';

/**
 * Standard allowed values per Prescription API Specification (page 2)
 */
export const DEFAULT_PRESCRIPTION_OPTIONS = {
  frequencies: [
    '1-0-0 (Morning)',
    '1-0-1 (Twice daily)',
    '1-1-1 (Thrice daily)',
    '0-0-1 (Night)',
    'SOS (As needed)',
    'Stat (Immediate single dose)',
  ],
  durations: [
    '3 Days',
    '5 Days',
    '7 Days',
    '14 Days',
    '30 Days',
    '60 Days',
    '90 Days',
    'Continuous',
  ],
  labPriorities: [
    'Routine',
    'Urgent',
    'STAT',
  ],
  categories: [
    'Cardiology',
    'Endocrine & Diabetes',
    'General Medicine',
    'Nephrology',
    'Orthopedics',
    'Pulmonology',
    'Gastroenterology',
    'Neurology',
  ],
  statuses: [
    'Active',
    'Refill Due',
    'Completed',
    'Cancelled',
  ],
  genders: [
    'Male',
    'Female',
    'Other',
  ],
};

/**
 * Generates a unique Idempotency-Key to prevent duplicate prescriptions on double click
 */
export const generateIdempotencyKey = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rx-idem-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Normalizes error responses as documented:
 * - 401: No or expired token -> Send user to login
 * - 403: Prescription belongs to another doctor, or wrong role -> Show message
 * - 404: Prescription not found -> Show message
 * - 422: A value is not allowed or a required field is missing -> Show message; names the field
 */
export const extractPrescriptionError = (error, defaultMsg = 'An unexpected error occurred.') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  let message = data?.message || data?.Message || error?.message || defaultMsg;

  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    data.errors.forEach((err) => {
      if (err?.field) {
        fieldErrors[err.field] = err.message;
      }
    });
  } else if (data?.errors && typeof data.errors === 'object') {
    Object.entries(data.errors).forEach(([field, msg]) => {
      fieldErrors[field] = Array.isArray(msg) ? msg.join(', ') : String(msg);
    });
  }

  if (status === 401) {
    message = data?.message || 'Your session has expired or token is invalid. Please log in again.';
  } else if (status === 403) {
    message = data?.message || 'Access denied: Prescription belongs to another doctor or insufficient role permission.';
  } else if (status === 404) {
    message = data?.message || 'Prescription not found.';
  } else if (status === 422) {
    const errorDetails = Object.values(fieldErrors).join(', ');
    message = errorDetails
      ? `Validation error (HTTP 422): ${errorDetails}`
      : (data?.message || 'Validation error: A required field is missing or contains an invalid value.');
  }

  return {
    status,
    message,
    fieldErrors,
    raw: data,
  };
};

/**
 * Normalizes a raw prescription object from the API into a consistent frontend model
 */
export const normalizePrescription = (raw) => {
  if (!raw) return null;

  const id = raw.id ?? raw.PrescriptionId ?? raw.prescriptionId ?? raw._id ?? '';
  const rxNumber = raw.rxNumber ?? raw.RxNumber ?? (id ? `RX-LH-${id}` : 'RX-LH-0000');
  const uhid = raw.uhid ?? raw.UHID ?? raw.patientUhid ?? '';
  const patientName = raw.patientName ?? raw.PatientName ?? '';
  const patientId = raw.patientId ?? raw.PatientId ?? '';
  const appointmentId = raw.appointmentId ?? raw.AppointmentId ?? '';
  const age = raw.age !== undefined && raw.age !== null ? raw.age : '';
  const gender = raw.gender ?? raw.Gender ?? 'Male';
  const phone = raw.phone ?? raw.Phone ?? '';
  const category = raw.category ?? raw.Category ?? 'General Medicine';
  const status = raw.status ?? raw.Status ?? 'Active';

  // Diagnoses
  let diagnosis = raw.diagnosis ?? raw.Diagnosis ?? '';
  const rawDiagnoses = raw.diagnoses ?? raw.Diagnoses ?? [];
  const diagnoses = Array.isArray(rawDiagnoses)
    ? rawDiagnoses.map((d) => {
        if (typeof d === 'string') return { diagnosisName: d };
        return {
          diagnosisName: d.diagnosisName || d.name || d.code || '',
        };
      })
    : [];

  if (!diagnosis && diagnoses.length > 0) {
    diagnosis = diagnoses.map((d) => d.diagnosisName).filter(Boolean).join(', ');
  }

  // Medicines
  const rawMedicines = raw.medicines ?? raw.Medicines ?? [];
  const medicines = Array.isArray(rawMedicines)
    ? rawMedicines.map((m) => ({
        drugName: m.drugName ?? m.DrugName ?? m.name ?? '',
        dosage: m.dosage ?? m.Dosage ?? '',
        frequency: m.frequency ?? m.Frequency ?? '1-0-0 (Morning)',
        duration: m.duration ?? m.Duration ?? '5 Days',
        instructions: m.instructions ?? m.Instructions ?? 'After food',
        quantity: m.quantity !== undefined && m.quantity !== null ? Number(m.quantity) : 1,
        route: m.route ?? m.Route ?? 'Oral',
        timing: m.timing ?? m.Timing ?? '',
      }))
    : [];

  // Labs
  const rawLabs = raw.labs ?? raw.Labs ?? [];
  const labs = Array.isArray(rawLabs)
    ? rawLabs.map((l) => ({
        labName: l.labName ?? l.LabName ?? l.name ?? (typeof l === 'string' ? l : ''),
        priority: l.priority ?? l.Priority ?? 'Routine',
      }))
    : [];

  // Follow-up
  const followUpDays = raw.followUpDays ?? raw.FollowUpDays ?? null;
  let followUpDate = raw.followUpDate ?? raw.FollowUpDate ?? '';
  if (!followUpDate && followUpDays) {
    followUpDate = `${followUpDays} Days`;
  }

  // Date
  let date = raw.date ?? raw.Date ?? raw.createdAt ?? raw.CreatedAt ?? '';
  if (date && typeof date === 'string' && date.includes('T')) {
    date = date.split('T')[0];
  }
  if (!date) {
    date = new Date().toISOString().split('T')[0];
  }

  return {
    id: String(id),
    prescriptionId: id,
    rxNumber,
    uhid,
    patientName,
    patientId,
    appointmentId,
    age,
    gender,
    phone,
    category,
    status,
    diagnosis,
    diagnoses,
    chiefComplaints: raw.chiefComplaints ?? raw.ChiefComplaints ?? '',
    clinicalObservations: raw.clinicalObservations ?? raw.ClinicalObservations ?? '',
    vitalsBp: raw.vitalsBp ?? raw.VitalsBp ?? '',
    vitalsPulse: raw.vitalsPulse ?? raw.VitalsPulse ?? '',
    vitalsSpo2: raw.vitalsSpo2 ?? raw.VitalsSpo2 ?? '',
    vitalsTemp: raw.vitalsTemp ?? raw.VitalsTemp ?? '',
    vitalsWeight: raw.vitalsWeight ?? raw.VitalsWeight ?? '',
    vitalsHeight: raw.vitalsHeight ?? raw.VitalsHeight ?? '',
    vitalsBmi: raw.vitalsBmi ?? raw.VitalsBmi ?? '',
    vitalsRbs: raw.vitalsRbs ?? raw.VitalsRbs ?? '',
    generalAdvice: raw.generalAdvice ?? raw.GeneralAdvice ?? raw.advice ?? '',
    investigations: raw.investigations ?? raw.Investigations ?? labs.map((l) => l.labName).join(', '),
    followUpDays,
    followUpDate,
    medicines,
    labs,
    date,
    doctorName: raw.doctorName ?? raw.DoctorName ?? '',
    speciality: raw.speciality ?? raw.Speciality ?? raw.department ?? '',
    amendmentNote: raw.amendmentNote ?? raw.AmendmentNote ?? '',
    raw,
  };
};

/**
 * Prepares the request payload according to the spec:
 * POST /doctor-prescriptions and PUT /doctor-prescriptions/{id}
 */
export const buildPrescriptionPayload = (data) => {
  const payload = {
    patientName: String(data.patientName || '').trim(),
    category: data.category || 'General Medicine',
    diagnosis: String(data.diagnosis || '').trim(),
    generalAdvice: data.generalAdvice || '',
  };

  // Optional identifiers
  if (data.patientId !== undefined && data.patientId !== null && data.patientId !== '') {
    const num = Number(data.patientId);
    payload.patientId = isNaN(num) ? data.patientId : num;
  }
  if (data.appointmentId !== undefined && data.appointmentId !== null && data.appointmentId !== '') {
    const num = Number(data.appointmentId);
    payload.appointmentId = isNaN(num) ? data.appointmentId : num;
  }

  if (data.age !== undefined && data.age !== null && data.age !== '') {
    payload.age = Number(data.age);
  }
  if (data.gender) payload.gender = data.gender;
  if (data.phone) payload.phone = String(data.phone).trim();

  // Clinical observations & complaints
  if (data.chiefComplaints) payload.chiefComplaints = String(data.chiefComplaints).trim();
  if (data.clinicalObservations) payload.clinicalObservations = String(data.clinicalObservations).trim();

  // Vitals
  if (data.vitalsBp) payload.vitalsBp = String(data.vitalsBp).trim();
  if (data.vitalsPulse !== undefined && data.vitalsPulse !== null && data.vitalsPulse !== '') {
    payload.vitalsPulse = Number(data.vitalsPulse) || data.vitalsPulse;
  }
  if (data.vitalsSpo2 !== undefined && data.vitalsSpo2 !== null && data.vitalsSpo2 !== '') {
    payload.vitalsSpo2 = Number(data.vitalsSpo2) || data.vitalsSpo2;
  }
  if (data.vitalsTemp !== undefined && data.vitalsTemp !== null && data.vitalsTemp !== '') {
    payload.vitalsTemp = Number(data.vitalsTemp) || data.vitalsTemp;
  }
  if (data.vitalsWeight !== undefined && data.vitalsWeight !== null && data.vitalsWeight !== '') {
    payload.vitalsWeight = Number(data.vitalsWeight) || data.vitalsWeight;
  }
  if (data.vitalsHeight !== undefined && data.vitalsHeight !== null && data.vitalsHeight !== '') {
    payload.vitalsHeight = Number(data.vitalsHeight) || data.vitalsHeight;
  }
  if (data.vitalsBmi !== undefined && data.vitalsBmi !== null && data.vitalsBmi !== '') {
    payload.vitalsBmi = Number(data.vitalsBmi) || data.vitalsBmi;
  }
  if (data.vitalsRbs !== undefined && data.vitalsRbs !== null && data.vitalsRbs !== '') {
    payload.vitalsRbs = Number(data.vitalsRbs) || data.vitalsRbs;
  }

  // Follow-up days (numeric)
  if (data.followUpDays !== undefined && data.followUpDays !== null && data.followUpDays !== '') {
    payload.followUpDays = Number(data.followUpDays);
  } else if (data.followUpDate) {
    const match = String(data.followUpDate).match(/\d+/);
    if (match) payload.followUpDays = parseInt(match[0], 10);
  }

  // Medicines (drugName required)
  if (Array.isArray(data.medicines)) {
    payload.medicines = data.medicines
      .map((m) => {
        const drugName = (m.drugName || m.name || '').trim();
        if (!drugName) return null;
        return {
          drugName,
          dosage: m.dosage || '',
          frequency: m.frequency || '1-0-0 (Morning)',
          duration: m.duration || '5 Days',
          instructions: m.instructions || 'After food',
          quantity: m.quantity !== undefined && m.quantity !== null && m.quantity !== '' ? Number(m.quantity) : 5,
        };
      })
      .filter(Boolean);
  } else {
    payload.medicines = [];
  }

  // Labs (labName required)
  if (Array.isArray(data.labs) && data.labs.length > 0) {
    payload.labs = data.labs
      .map((l) => {
        const labName = (l.labName || l.name || (typeof l === 'string' ? l : '')).trim();
        if (!labName) return null;
        return {
          labName,
          priority: l.priority || 'Routine',
        };
      })
      .filter(Boolean);
  } else if (data.investigations) {
    payload.labs = String(data.investigations)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ labName: name, priority: 'Routine' }));
  } else {
    payload.labs = [];
  }

  // Diagnoses (diagnosisName required)
  if (Array.isArray(data.diagnoses) && data.diagnoses.length > 0) {
    payload.diagnoses = data.diagnoses
      .map((d) => {
        const diagnosisName = (d.diagnosisName || d.name || d.code || (typeof d === 'string' ? d : '')).trim();
        if (!diagnosisName) return null;
        return { diagnosisName };
      })
      .filter(Boolean);
  } else if (data.diagnosis) {
    payload.diagnoses = String(data.diagnosis)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ diagnosisName: name }));
  } else {
    payload.diagnoses = [];
  }

  // Edit fields
  if (data.status) payload.status = data.status;
  if (data.amendmentNote) payload.amendmentNote = String(data.amendmentNote).trim();

  return payload;
};

// In-memory cache for options
let cachedOptions = null;

export const prescriptionService = {
  /**
   * 1. GET /doctor-prescriptions/options
   * Returns frequencies, durations, labPriorities, categories, statuses. Call once and use for all dropdowns.
   */
  getOptions: async (forceRefresh = false) => {
    if (!forceRefresh && cachedOptions) {
      return cachedOptions;
    }

    try {
      const response = await axiosInstance.get('/doctor-prescriptions/options');
      const res = response.data;
      const opts = res?.data || res || {};

      cachedOptions = {
        frequencies: Array.isArray(opts.frequencies) && opts.frequencies.length > 0
          ? opts.frequencies
          : DEFAULT_PRESCRIPTION_OPTIONS.frequencies,
        durations: Array.isArray(opts.durations) && opts.durations.length > 0
          ? opts.durations
          : DEFAULT_PRESCRIPTION_OPTIONS.durations,
        labPriorities: Array.isArray(opts.labPriorities) && opts.labPriorities.length > 0
          ? opts.labPriorities
          : DEFAULT_PRESCRIPTION_OPTIONS.labPriorities,
        categories: Array.isArray(opts.categories) && opts.categories.length > 0
          ? opts.categories
          : DEFAULT_PRESCRIPTION_OPTIONS.categories,
        statuses: Array.isArray(opts.statuses) && opts.statuses.length > 0
          ? opts.statuses
          : DEFAULT_PRESCRIPTION_OPTIONS.statuses,
        genders: Array.isArray(opts.genders) && opts.genders.length > 0
          ? opts.genders
          : DEFAULT_PRESCRIPTION_OPTIONS.genders,
      };

      return cachedOptions;
    } catch (err) {
      console.warn('[prescriptionService] Could not fetch options from server, using allowed defaults:', err.message);
      cachedOptions = { ...DEFAULT_PRESCRIPTION_OPTIONS };
      return cachedOptions;
    }
  },

  /**
   * 2. GET /doctor-prescriptions
   * Query: search, status, category, fromDate, toDate, patientId, sort, page, pageSize.
   * meta has paging and counts (Total, Active, RefillDue, TodayCount, TotalMeds).
   */
  getPrescriptions: async (params = {}) => {
    try {
      const cleanParams = {};
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '' && v !== 'All') {
          cleanParams[k] = v;
        }
      });

      const response = await axiosInstance.get('/doctor-prescriptions', { params: cleanParams });
      const res = response.data;

      let rawList = [];
      if (Array.isArray(res?.data)) {
        rawList = res.data;
      } else if (Array.isArray(res)) {
        rawList = res;
      } else if (Array.isArray(res?.prescriptions)) {
        rawList = res.prescriptions;
      }

      const list = rawList.map(normalizePrescription).filter(Boolean);
      const meta = res?.meta || {};
      const summary = meta.summary || meta.Summary || {
        Total: meta.total ?? list.length,
        Active: list.filter((r) => r.status === 'Active' || !r.status).length,
        RefillDue: list.filter((r) => r.status === 'Refill Due').length,
        TodayCount: list.filter((r) => r.date === new Date().toISOString().split('T')[0]).length,
        TotalMeds: list.reduce((acc, curr) => acc + (curr.medicines?.length || 0), 0),
      };

      return {
        success: true,
        data: list,
        meta: {
          total: meta.total ?? list.length,
          page: meta.page ?? 1,
          pageSize: meta.pageSize ?? 10,
          totalPages: meta.totalPages ?? 1,
          summary,
        },
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, 'Failed to fetch prescriptions.');
      throw errorDetails;
    }
  },

  /**
   * 3. GET /doctor-prescriptions/{id}
   * Returns the prescription with Medicines, Labs and Diagnoses lists.
   */
  getPrescriptionById: async (id) => {
    if (!id) throw new Error('Prescription ID is required.');
    try {
      const response = await axiosInstance.get(`/doctor-prescriptions/${encodeURIComponent(id)}`);
      const res = response.data;
      const rawData = res?.data || res;
      return {
        success: true,
        data: normalizePrescription(rawData),
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, `Failed to fetch prescription #${id}.`);
      throw errorDetails;
    }
  },

  /**
   * 4. POST /doctor-prescriptions
   * Returns PrescriptionId, RxNumber, UHID.
   * Sends Idempotency-Key header to avoid duplicate prescriptions on double click.
   */
  createPrescription: async (prescriptionData, customIdempotencyKey = null) => {
    try {
      const payload = buildPrescriptionPayload(prescriptionData);
      const idempotencyKey = customIdempotencyKey || generateIdempotencyKey();

      const response = await axiosInstance.post('/doctor-prescriptions', payload, {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      });

      const res = response.data;
      const returnedData = res?.data || res;
      const normalized = normalizePrescription({
        ...payload,
        ...returnedData,
        id: returnedData?.PrescriptionId || returnedData?.id || payload.id,
        rxNumber: returnedData?.RxNumber || returnedData?.rxNumber,
        uhid: returnedData?.UHID || returnedData?.uhid || prescriptionData.uhid,
      });

      return {
        success: true,
        data: normalized,
        message: res?.message || 'Prescription created successfully.',
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, 'Failed to create prescription.');
      throw errorDetails;
    }
  },

  /**
   * 5. PUT /doctor-prescriptions/{id}
   * Same body as create plus status and amendmentNote.
   */
  updatePrescription: async (id, prescriptionData) => {
    if (!id) throw new Error('Prescription ID is required to update.');
    try {
      const payload = buildPrescriptionPayload(prescriptionData);
      const response = await axiosInstance.put(`/doctor-prescriptions/${encodeURIComponent(id)}`, payload);
      const res = response.data;
      const returnedData = res?.data || res;

      return {
        success: true,
        data: normalizePrescription({ ...payload, ...returnedData, id }),
        message: res?.message || 'Prescription updated successfully.',
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, `Failed to update prescription #${id}.`);
      throw errorDetails;
    }
  },

  /**
   * 6. POST /doctor-prescriptions/{id}/refill
   * No body. Creates a new prescription from this one.
   */
  refillPrescription: async (id) => {
    if (!id) throw new Error('Prescription ID is required for refill.');
    try {
      const response = await axiosInstance.post(`/doctor-prescriptions/${encodeURIComponent(id)}/refill`);
      const res = response.data;
      const returnedData = res?.data || res;

      return {
        success: true,
        data: normalizePrescription(returnedData),
        message: res?.message || 'Prescription refilled successfully.',
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, `Failed to refill prescription #${id}.`);
      throw errorDetails;
    }
  },

  /**
   * 7. POST /doctor-prescriptions/{id}/cancel
   * Body: { "reason": "..." }
   */
  cancelPrescription: async (id, reason = 'Cancelled by doctor') => {
    if (!id) throw new Error('Prescription ID is required to cancel.');
    try {
      const response = await axiosInstance.post(`/doctor-prescriptions/${encodeURIComponent(id)}/cancel`, {
        reason: String(reason || 'Cancelled by doctor').trim(),
      });
      const res = response.data;
      return {
        success: true,
        data: res?.data ? normalizePrescription(res.data) : null,
        message: res?.message || 'Prescription cancelled successfully.',
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, `Failed to cancel prescription #${id}.`);
      throw errorDetails;
    }
  },

  /**
   * 8. DELETE /doctor-prescriptions/{id}
   * Body: { "reason": "..." }
   */
  deletePrescription: async (id, reason = 'Deleted by doctor') => {
    if (!id) throw new Error('Prescription ID is required to delete.');
    try {
      const response = await axiosInstance.delete(`/doctor-prescriptions/${encodeURIComponent(id)}`, {
        data: {
          reason: String(reason || 'Deleted by doctor').trim(),
        },
      });
      const res = response.data;
      return {
        success: true,
        message: res?.message || 'Prescription deleted successfully.',
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, `Failed to delete prescription #${id}.`);
      throw errorDetails;
    }
  },

  /**
   * 9. GET /doctor-prescriptions/presets?category=Cardiology
   * Ready-made medicine sets for a category.
   */
  getPresets: async (category = 'Cardiology') => {
    try {
      const response = await axiosInstance.get('/doctor-prescriptions/presets', {
        params: { category },
      });
      const res = response.data;
      const presets = res?.data || res || [];
      return {
        success: true,
        data: Array.isArray(presets) ? presets : [],
        raw: res,
      };
    } catch (err) {
      console.warn(`[prescriptionService] Could not fetch presets for ${category}:`, err.message);
      return {
        success: false,
        data: [],
        error: err.message,
      };
    }
  },

  /**
   * 10. GET /doctor-prescriptions/medicines?q=tel&limit=10
   * For the drug-name autocomplete.
   */
  searchMedicines: async (query = '', limit = 10) => {
    const q = String(query || '').trim();
    if (!q) return [];
    try {
      const response = await axiosInstance.get('/doctor-prescriptions/medicines', {
        params: { q, limit },
      });
      const res = response.data;
      const items = res?.data || res || [];
      if (Array.isArray(items)) {
        return items.map((item) => {
          if (typeof item === 'string') return { name: item, drugName: item };
          return {
            ...item,
            name: item.name || item.drugName || '',
            drugName: item.drugName || item.name || '',
          };
        });
      }
      return [];
    } catch (err) {
      console.warn(`[prescriptionService] Medicines search failed for "${q}":`, err.message);
      return [];
    }
  },

  /**
   * Patient Prescription APIs:
   * GET /patient-prescriptions?page=1&pageSize=10
   */
  getPatientPrescriptions: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/patient-prescriptions', { params });
      const res = response.data;
      const rawList = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      return {
        success: true,
        data: rawList.map(normalizePrescription).filter(Boolean),
        meta: res?.meta || {},
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, 'Failed to fetch patient prescriptions.');
      throw errorDetails;
    }
  },

  /**
   * Patient Prescription APIs:
   * GET /patient-prescriptions/{id}
   */
  getPatientPrescriptionById: async (id) => {
    try {
      const response = await axiosInstance.get(`/patient-prescriptions/${encodeURIComponent(id)}`);
      const res = response.data;
      return {
        success: true,
        data: normalizePrescription(res?.data || res),
        raw: res,
      };
    } catch (err) {
      const errorDetails = extractPrescriptionError(err, `Failed to fetch patient prescription #${id}.`);
      throw errorDetails;
    }
  },
};

export default prescriptionService;
