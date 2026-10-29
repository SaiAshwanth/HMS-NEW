import axiosInstance from '../../../axios/axios';
import { doctorProfileService } from '../../../services/doctorProfileService.js';
import { normalizeDoctorRecord } from '../../superadmin/context/HMSContext.jsx';

/**
 * Service for handling Admin portal API requests.
 * Patient and doctor lists use the same endpoints as the Super Admin portal so both portals show
 * the same data; the /admin-profile/ endpoints are the fallback if the server rejects the admin token.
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

const isForbiddenOrMissing = (error) => [403, 404].includes(error.response?.status);

const listFrom = (resData) =>
  resData?.data?.patients ||
  resData?.patients ||
  (Array.isArray(resData?.data) ? resData.data : null) ||
  (Array.isArray(resData) ? resData : []);

const ageFromDob = (dob) => {
  const birth = new Date(dob);
  if (!dob || isNaN(birth.getTime())) return 0;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
  return age;
};

// Maps a patient from either endpoint into the Super Admin table shape, keeping the
// PascalCase keys the admin detail modal and dashboard read.
export const normalizePatientRecord = (p, idx = 0) => {
  const patientId = p.PatientId ?? p.patientId ?? p.id ?? `pat-${idx + 1}`;
  const userId = p.UserId ?? p.userId ?? null;
  const firstName = p.FirstName || p.firstName || '';
  const lastName = p.LastName || p.lastName || '';
  const name =
    p.FullName || p.fullName || p.name || `${firstName} ${lastName}`.trim() || p.Username || p.username || 'Unnamed Patient';
  const dob = p.DateOfBirth || p.dateOfBirth || p.dob || '';
  const rawBlood = p.BloodGroup || p.bloodGroup || '';
  const bloodGroup = rawBlood.includes('Not Tested') ? '' : rawBlood;
  const phone = p.Phone || p.phone || '';
  const email = p.Email || p.email || '';
  const gender = p.Gender || p.gender || 'Unspecified';
  const address = p.Address || p.address || '';
  const username = p.Username || p.username || '';
  const admissionType = p.admissionType || p.AdmissionType;

  return {
    ...p,
    id: String(patientId),
    PatientId: String(patientId),
    UserId: userId ? String(userId) : null,
    mrn: p.PatientMRN ?? p.patientMRN ?? p.mrn ?? `MRN-2026-${String(patientId).padStart(4, '0')}`,
    name,
    FullName: name,
    FirstName: firstName,
    LastName: lastName,
    gender,
    Gender: gender,
    age: Number(p.age ?? p.Age) || ageFromDob(dob),
    DateOfBirth: dob,
    phone,
    Phone: phone,
    email,
    Email: email,
    address,
    Address: address,
    username,
    Username: username,
    bloodGroup,
    BloodGroup: bloodGroup,
    relative: {
      name: p.relative?.name || p.relativeName || p.RelativeName || p.attendantName || '',
      relationship: p.relative?.relationship || p.relativeRelationship || p.RelativeRelationship || p.relativeRelation || 'Attendant',
      phone: p.relative?.phone || p.relativePhone || p.RelativePhone || p.attendantPhone || '',
    },
    assignedDoctorName: p.assignedDoctorName ?? p.doctorName ?? p.DoctorName ?? '',
    department: p.department || p.Department || 'General Internal Medicine',
    status: p.status || p.Status || (admissionType === 'Inpatient' ? 'Admitted' : 'Active OPD'),
    wardBed: p.wardBed || p.WardBed || '',
  };
};

export const adminService = {
  /**
   * Fetch all registered patients
   * GET /api/v1/superadmin/patients (same as Super Admin), falls back to /admin-profile/patients
   */
  getPatients: async () => {
    let resData;
    try {
      // ponytail: one page of 100, add server-side paging when the patient count outgrows it
      const res = await axiosInstance.get('/superadmin/patients', { params: { page: 1, pageSize: 100 } });
      resData = res.data;
    } catch (error) {
      if (!isForbiddenOrMissing(error)) throw error;
      resData = await getWithFallback('/api/v1/admin-profile/patients', '/admin-profile/patients');
    }
    return listFrom(resData).map(normalizePatientRecord);
  },

  /**
   * Fetch single patient by PatientId, UserId, or Username
   * GET /api/v1/admin-profile/patients/:key
   */
  getPatientByKey: async (key) => {
    const encoded = encodeURIComponent(key);
    return getWithFallback(
      `/api/v1/admin-profile/patients/${encoded}`,
      `/admin-profile/patients/${encoded}`
    );
  },

  /**
   * Fetch all registered doctors
   * GET /doctor-profiles (same as Super Admin), falls back to /admin-profile/doctors
   */
  getDoctors: async () => {
    let list;
    try {
      list = await doctorProfileService.getDoctorProfiles();
    } catch (error) {
      if (!isForbiddenOrMissing(error)) throw error;
      const raw = listFrom(await getWithFallback('/api/v1/admin-profile/doctors', '/admin-profile/doctors'));
      // admin-profile uses different key names than /doctor-profiles
      list = raw.map((d) => ({
        ...d,
        name: d.DoctorName || d.doctorName || d.fullName || d.FullName || d.name,
        specialization: d.Specialization || d.specialization || d.specialty,
        consultationFee: d.Fee ?? d.fee ?? d.consultationFee ?? d.ConsultationFee,
        yearsOfExperience: d.ExperienceYears ?? d.experienceYears ?? d.yearsOfExperience ?? d.experience,
        opdCabin: d.OPDCabin || d.opdCabin || d.OpdCabin || d.RoomNumber || d.roomNumber,
      }));
    }
    // WorkingDays / ShiftTiming are what the admin detail modal and dashboard read
    return list.map(normalizeDoctorRecord).map((d) => ({
      WorkingDays: d.availableDays.join(', '),
      ShiftTiming: d.opdTimings,
      ...d,
    }));
  },

  /**
   * Fetch single doctor by DoctorId or DoctorName
   * GET /api/v1/admin-profile/doctors/:key
   */
  getDoctorByKey: async (key) => {
    const encoded = encodeURIComponent(key);
    return getWithFallback(
      `/api/v1/admin-profile/doctors/${encoded}`,
      `/admin-profile/doctors/${encoded}`
    );
  },

  /**
   * Fetch all registered pharmacists
   * GET /api/v1/admin-profile/pharmacists
   */
  getPharmacists: async () => {
    return getWithFallback('/api/v1/admin-profile/pharmacists', '/admin-profile/pharmacists');
  },

  /**
   * Fetch single pharmacist by key
   * GET /api/v1/admin-profile/pharmacists/:key
   */
  getPharmacistByKey: async (key) => {
    const encoded = encodeURIComponent(key);
    return getWithFallback(
      `/api/v1/admin-profile/pharmacists/${encoded}`,
      `/admin-profile/pharmacists/${encoded}`
    );
  },
};

export default adminService;
