import axiosInstance from '../../../axios/axios';

/**
 * Service for handling Admin portal API requests.
 * Patients and doctors use the /admin-profile/ endpoints from the backend's Admin Portal API guide (1 Nov 2026).
 *
 * Paged list responses: { success, message, data: { items, page, pageSize, totalCount, totalPages } }
 * Single-record responses: { success, message, data: {...} }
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

const PAGE_SIZE = 100;

// Walks every page of a paged list endpoint, since the dashboard, reports and header search need the full list.
// pageSize 100 is the server maximum (larger values return 422).
// ponytail: loads every page up front; switch the tables to server-side paging if lists reach thousands of rows
const getAllPages = async (path) => {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await axiosInstance.get(path, { params: { page, pageSize: PAGE_SIZE } });
    const data = res.data?.data || {};
    // The deployed server (2 Nov 2026) still returns a bare array with no totals; a short page means the last one.
    if (Array.isArray(data)) {
      items.push(...data);
      if (data.length < PAGE_SIZE) return items.map(camelKeys);
      continue;
    }
    items.push(...(data.items || []));
    if (page >= (data.totalPages || 1)) return items.map(camelKeys);
  }
};

// The deployed server still sends PascalCase / snake_case keys (PatientId, first_name); the guide's format is camelCase.
// ponytail: drop this once the server matches the guide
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

// Maps an /admin-profile/doctors record into the roster shape the admin views and detail modal read.
// dayOfWeek / startTime / endTime / isActive are what the deployed server sends in place of the guide's fields.
export const normalizeDoctorRecord = (d) => {
  const doctorId = String(d.doctorId);
  const fullName = d.fullName || `${d.firstName || ''} ${d.lastName || ''}`.trim();
  const name = fullName.startsWith('Dr.') ? fullName : `Dr. ${fullName || 'Medical Specialist'}`;
  const availableDays = Array.isArray(d.availableDays) ? d.availableDays : d.dayOfWeek ? [d.dayOfWeek.slice(0, 3)] : [];
  const opdStart = d.opdStartTime || d.startTime;
  const opdEnd = d.opdEndTime || d.endTime;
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
    qualification: d.qualification || '',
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
   * Fetch all registered patients (every page)
   * GET /api/v1/admin-profile/patients?page=&pageSize=
   */
  getPatients: async () => (await getAllPages('/admin-profile/patients')).map(normalizePatientRecord),

  /**
   * Register a new patient
   * POST /api/v1/admin-profile/patients
   */
  registerPatient: async (payload) => {
    const res = await axiosInstance.post('/admin-profile/patients', payload);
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
   * Fetch all registered doctors (every page)
   * GET /api/v1/admin-profile/doctors?page=&pageSize=
   */
  getDoctors: async () => (await getAllPages('/admin-profile/doctors')).map(normalizeDoctorRecord),

  /**
   * Fetch all registered pharmacists
   * GET /api/v1/admin-profile/pharmacists
   */
  getPharmacists: async () => {
    return getWithFallback('/api/v1/admin-profile/pharmacists', '/admin-profile/pharmacists');
  },
};

export default adminService;
