import axiosInstance from '../../../axios/axios';

/**
 * Service for handling Admin portal API requests, per the backend's "CareSphere HIMS: Admin Portal API" guide (3 Nov 2026).
 *
 * List responses: { success, message, data: [...], meta: { total, page, pageSize, totalPages, overallTotal } }
 * Without page/pageSize a list endpoint returns every row.
 */

const getWithFallback = async (primaryPath, fallbackPath) => {
  try {
    const res = await axiosInstance.get(primaryPath);
    return res.data;
  } catch (error) {
    if (error.response?.status === 404 && fallbackPath) {
      const fallbackRes = await axiosInstance.get(fallbackPath);
      return fallbackRes.data;
    }
    throw error;
  }
};

// Whole list in one call (no page/pageSize). Used by the dashboard, sidebar badges, reports and the register form.
const getAll = async (path, normalize) => {
  const res = await axiosInstance.get(path);
  return (res.data?.data || []).map(camelKeys).map(normalize);
};

// One page of a [search] list: the server searches and filters every row, then pages the matches.
// filters = { Column: value }, sent as filter[Column]=value; empty values mean "All".
const getPage = async (path, { page, pageSize, search, filters = {} }, normalize) => {
  const params = { page, pageSize };
  if (search) params.search = search;
  Object.entries(filters).forEach(([col, value]) => {
    if (value) params[`filter[${col}]`] = value;
  });
  const res = await axiosInstance.get(path, { params });
  return {
    items: (res.data?.data || []).map(camelKeys).map(normalize),
    total: res.data?.meta?.total ?? 0,
  };
};

// The server sends PascalCase (PatientId) and snake_case (first_name) keys; the normalizers read camelCase.
const camelKeys = (o) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => [
      k.replace(/_(\w)/g, (_, c) => c.toUpperCase()).replace(/^[A-Z]/, (c) => c.toLowerCase()),
      v,
    ])
  );

const ageFromDob = (dob) => {
  const birth = new Date(dob);
  if (!dob || isNaN(birth.getTime())) return 0;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
  return age;
};

// Maps an /admin-profile/patients record into the table shape, keeping the PascalCase keys the
// admin detail modal and dashboard read.
export const normalizePatientRecord = (p) => {
  const patientId = String(p.patientId);
  const name = p.fullName || `${p.firstName || ''} ${p.lastName || ''}`.trim() || p.username || 'Unnamed Patient';
  const gender = p.gender || 'Unspecified';
  const bloodGroup = p.bloodGroup || '';

  return {
    ...p,
    id: patientId,
    PatientId: patientId,
    UserId: p.userId ? String(p.userId) : null,
    mrn: p.patientMRN || `MRN-${patientId.padStart(4, '0')}`,
    name,
    FullName: name,
    FirstName: p.firstName || '',
    LastName: p.lastName || '',
    gender,
    Gender: gender,
    age: Number(p.age) || ageFromDob(p.dateOfBirth),
    DateOfBirth: p.dateOfBirth || '',
    phone: p.phone || '',
    Phone: p.phone || '',
    email: p.email || '',
    Email: p.email || '',
    address: p.address || '',
    Address: p.address || '',
    username: p.username || '',
    Username: p.username || '',
    bloodGroup,
    BloodGroup: bloodGroup,
    relative: {
      name: p.relativeName || '',
      relationship: p.relativeRelationship || 'Attendant',
      phone: p.relativePhone || '',
    },
    assignedDoctorName: p.doctorName || '',
    department: p.department || 'General Internal Medicine',
    status: p.status || (p.admissionType === 'Inpatient' ? 'Admitted' : 'Active OPD'),
    wardBed: p.wardBed || '',
  };
};

// /doctor-profiles sends times as "1970-01-01T09:00:00.000Z"; other endpoints send "09:00".
const hhmm = (t) => (t && t.includes('T') ? t.slice(11, 16) : t);

// Maps a /doctor-profiles record into the roster shape the admin views and detail modal read.
export const normalizeDoctorRecord = (d) => {
  const doctorId = String(d.doctorId ?? d.id);
  const fullName = d.fullName || d.doctorName || `${d.firstName || ''} ${d.lastName || ''}`.trim();
  const name = fullName.startsWith('Dr.') ? fullName : `Dr. ${fullName || 'Medical Specialist'}`;
  const availableDays = Array.isArray(d.availableDays) ? d.availableDays : d.dayOfWeek ? [d.dayOfWeek.slice(0, 3)] : [];
  const opdStart = hhmm(d.opdStartTime || d.startTime);
  const opdEnd = hhmm(d.opdEndTime || d.endTime);
  const opdTimings = opdStart && opdEnd ? `${opdStart} - ${opdEnd}` : '';
  const specialty = d.specialization || 'General Medicine';
  const experience = Number(d.yearsOfExperience) || 0;

  return {
    ...d,
    id: doctorId,
    DoctorId: doctorId,
    doctorId,
    userId: d.userId ? String(d.userId) : null,
    UserId: d.userId ? String(d.userId) : null,
    name,
    DoctorName: name,
    firstName: d.firstName || '',
    FirstName: d.firstName || '',
    lastName: d.lastName || '',
    LastName: d.lastName || '',
    gender: d.gender || '',
    specialty,
    specialization: specialty,
    experience,
    yearsOfExperience: experience,
    qualification: d.qualification || d.qualificationDegree || '',
    phone: d.phone || '',
    email: d.email || '',
    consultationFee: Number(d.consultationFee) || 0,
    availableDays,
    opdTimings,
    roomNumber: d.opdCabin || '',
    opdCabin: d.opdCabin || '',
    status: d.dutyStatus || (d.isActive === false ? 'Off Duty' : 'On Duty'),
    registrationNumber: d.registrationNumber || '',
    licenseNumber: d.registrationNumber || '',
    doctorCode: d.doctorCode || `LH-DOC-${doctorId}`,
    WorkingDays: availableDays.join(', '),
    ShiftTiming: opdTimings,
  };
};

export const adminService = {
  /**
   * Fetch all registered patients
   * GET /api/v1/admin-profile/patients
   */
  getPatients: () => getAll('/admin-profile/patients', normalizePatientRecord),

  /**
   * One page of patients, searched and filtered on the server
   * GET /api/v1/admin-profile/patients?page=&pageSize=&search=&filter[BloodGroup]=
   */
  getPatientsPage: (opts) => getPage('/admin-profile/patients', opts, normalizePatientRecord),

  /**
   * Register a new patient (same endpoint as the Super Admin portal; the Admin token is attached)
   * POST /api/v1/patient-auth/register
   */
  registerPatient: async (payload) => {
    const res = await axiosInstance.post('/patient-auth/register', payload);
    return res.data;
  },

  /**
   * Update a patient's demographics and attendant details
   * PUT /api/v1/admin-profile/patients/:patientId
   */
  updatePatient: async (patientId, payload) => {
    const res = await axiosInstance.put(`/admin-profile/patients/${encodeURIComponent(patientId)}`, payload);
    return res.data;
  },

  /**
   * Fetch all registered doctors
   * GET /api/v1/doctor-profiles
   */
  getDoctors: () => getAll('/doctor-profiles', normalizeDoctorRecord),

  /**
   * One page of doctors, searched and filtered on the server
   * GET /api/v1/doctor-profiles?page=&pageSize=&search=&filter[specialization]=
   */
  getDoctorsPage: (opts) => getPage('/doctor-profiles', opts, normalizeDoctorRecord),

  /**
   * Unique doctor specializations, A to Z
   * GET /api/v1/doctors/specializations
   */
  getSpecializations: async () => {
    const res = await axiosInstance.get('/doctors/specializations');
    return res.data?.data || [];
  },

  /**
   * Active doctors of one speciality (no paging, so the full list comes back)
   * GET /api/v1/doctors?specialization=
   */
  getDoctorsBySpecialization: async (specialization) => {
    const res = await axiosInstance.get('/doctors', { params: { specialization } });
    return (res.data?.data || []).map(camelKeys).map(normalizeDoctorRecord);
  },

  /**
   * Fetch all registered pharmacists
   * GET /api/v1/admin-profile/pharmacists
   */
  getPharmacists: async () => {
    return getWithFallback('/api/v1/admin-profile/pharmacists', '/admin-profile/pharmacists');
  },
};

export default adminService;
