import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import axiosInstance from '../../../axios/axios';
import {
  initialPatients,
  initialPharmacists,
  initialWardBeds,
  initialAppointments,
  initialRolesConfig,
  initialHospitalUsers,
  initialPharmacyItems,
  initialAuditLogs,
  HOSPITAL_DEPARTMENTS
} from '../data/mockData.js';
import { getUserDisplayName, formatRoleLabel } from '../../../utils/format.jsx';
import {
  pharmacistService,
  extractPharmacistApiError
} from '../../../services/pharmacistService.js';
import {
  doctorProfileService,
  extractDoctorApiError,
  parseTimeRangeTo24H,
  convertTo24Hour
} from '../../../services/doctorProfileService.js';

export const HMSContext = createContext(undefined);

// Normalizes doctor record from backend or local data into standard UI format
export const normalizeDoctorRecord = (d) => {
  if (!d) return null;
  const doctorId = d.DoctorId ?? d.doctorId ?? d.id;
  const userId = d.UserId ?? d.userId ?? null;

  // Name formatting
  let name = d.name || '';
  if (!name && (d.firstName || d.FirstName)) {
    const f = d.firstName || d.FirstName || '';
    const l = d.lastName || d.LastName || '';
    name = `Dr. ${f}${l ? ' ' + l : ''}`.trim();
  } else if (name && !name.startsWith('Dr.')) {
    name = `Dr. ${name}`;
  }

  // Parse availableDays
  let availableDays = d.AvailableDays ?? d.availableDays;
  if (typeof availableDays === 'string') {
    availableDays = availableDays.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (!Array.isArray(availableDays) || availableDays.length === 0) {
    availableDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  }

  // Parse shift times
  const shiftTime = d.ShiftTime ?? d.shiftTime ?? '';
  let opdStartTime = d.opdStartTime || '09:00';
  let opdEndTime = d.opdEndTime || '14:00';
  if (shiftTime && shiftTime.includes('-')) {
    const [s, e] = shiftTime.split('-');
    if (s) opdStartTime = convertTo24Hour(s.trim());
    if (e) opdEndTime = convertTo24Hour(e.trim());
  }

  const opdTimings = d.opdTimings || `${opdStartTime} - ${opdEndTime}`;

  return {
    ...d,
    id: String(doctorId),
    DoctorId: String(doctorId),
    doctorId: String(doctorId),
    userId: userId ? String(userId) : null,
    UserId: userId ? String(userId) : null,
    name: name || 'Dr. Medical Specialist',
    firstName: d.firstName || d.FirstName || '',
    lastName: d.lastName || d.LastName || '',
    gender: d.gender || d.Gender || 'Male',
    specialty: d.specialization || d.specialty || 'General Medicine',
    specialization: d.specialization || d.specialty || 'General Medicine',
    experience: Number(d.yearsOfExperience ?? d.experience ?? 0),
    yearsOfExperience: Number(d.yearsOfExperience ?? d.experience ?? 0),
    qualification: d.qualificationDegree || d.qualification || '',
    qualificationDegree: d.qualificationDegree || d.qualification || '',
    phone: d.phone || d.Phone || '',
    email: d.email || d.Email || '',
    consultationFee: Number(d.consultationFee ?? d.ConsultationFee ?? 1000),
    availableDays,
    opdStartTime,
    opdEndTime,
    opdTimings,
    roomNumber: d.opdCabin || d.OpdCabin || d.roomNumber || 'OPD Suite 201',
    opdCabin: d.opdCabin || d.OpdCabin || d.roomNumber || 'OPD Suite 201',
    status: d.dutyStatus || d.DutyStatus || d.status || 'On Duty',
    dutyStatus: d.dutyStatus || d.DutyStatus || d.status || 'On Duty',
    licenseNumber: d.registrationNumber || d.RegistrationNumber || d.licenseNumber || '',
    registrationNumber: d.registrationNumber || d.RegistrationNumber || d.licenseNumber || '',
    username: d.username || d.Username || '',
    doctorCode: d.doctorCode || `LH-DOC-${doctorId || Math.floor(8000 + Math.random() * 1000)}`,
  };
};

// Maps the CareSphere API's { success, message, errors: [{field, message}] } envelope into
// a display message plus a field->message map for inline form errors (422 validation).
export const extractApiError = (error, fallbackMessage) => {
  const status = error.response?.status;
  const message = error.response?.data?.message || error.message || fallbackMessage;
  const fieldErrors = {};
  (error.response?.data?.errors || []).forEach((e) => {
    if (e?.field) fieldErrors[e.field] = e.message;
  });
  return { message, fieldErrors, status };
};

// Maps the registration form fields to the POST /patient-auth/register body. Shared with the admin portal.
export const buildPatientRegistrationPayload = (patientData) => {
  const payload = {
    username: String(patientData.username || '').trim(),
    password: patientData.password,
    email: String(patientData.email || '').trim(),
    fullName: String(patientData.name || patientData.fullName || '').trim(),
    gender: patientData.gender,
    dateOfBirth: patientData.dob || patientData.dateOfBirth,
    phone: String(patientData.phone || '').trim(),
    address: String(patientData.address || '').trim(),
    relativeName: String(patientData.relative?.name || patientData.relativeName || '').trim(),
    relativeRelationship: String(patientData.relative?.relationship || patientData.relativeRelation || patientData.relativeRelationship || '').trim(),
    relativePhone: String(patientData.relative?.phone || patientData.relativePhone || '').trim(),
  };

  if (patientData.bloodGroup && patientData.bloodGroup !== '-- Leave Optional / Not Tested --' && patientData.bloodGroup !== 'Unknown / Not Tested') {
    payload.bloodGroup = patientData.bloodGroup;
  }
  if (patientData.allergies && patientData.allergies.trim()) {
    payload.allergies = patientData.allergies.trim();
  }
  if (patientData.height) {
    const h = Number(String(patientData.height).replace(/[^0-9.]/g, ''));
    if (!isNaN(h) && h > 0) payload.height = h;
  }
  if (patientData.weight) {
    const w = Number(String(patientData.weight).replace(/[^0-9.]/g, ''));
    if (!isNaN(w) && w > 0) payload.weight = w;
  }
  if (patientData.department && patientData.department.trim()) {
    payload.department = patientData.department.trim();
  }
  if (patientData.assignedDoctorId || patientData.doctorId) {
    const dId = Number(patientData.assignedDoctorId || patientData.doctorId);
    if (!isNaN(dId) && dId > 0) payload.doctorId = dId;
  }
  if (patientData.admissionType && patientData.admissionType.trim()) {
    payload.admissionType = patientData.admissionType.trim();
  }
  if (patientData.chiefComplaint && patientData.chiefComplaint.trim()) {
    payload.chiefComplaint = patientData.chiefComplaint.trim();
  }
  return payload;
};

// Maps the registration form fields to the POST /doctor-auth/register body. Shared with the admin portal.
export const buildDoctorRegistrationPayload = (doctorData) => {
  const {
    username,
    email,
    password,
    firstName,
    lastName,
    gender,
    specialty,
    specialization,
    qualification,
    qualificationDegree,
    experience,
    yearsOfExperience,
    phone,
    consultationFee,
    roomNumber,
    opdCabin,
    status,
    dutyStatus,
    licenseNumber,
    registrationNumber,
    selectedDays,
    availableDays,
    opdTimings,
    opdStartTime: rawOpdStartTime,
    opdEndTime: rawOpdEndTime,
  } = doctorData;

  // Parse times to HH:mm
  let opdStartTime = rawOpdStartTime ? convertTo24Hour(rawOpdStartTime) : '';
  let opdEndTime = rawOpdEndTime ? convertTo24Hour(rawOpdEndTime) : '';
  if (!opdStartTime || !opdEndTime) {
    const parsed = parseTimeRangeTo24H(opdTimings);
    opdStartTime = opdStartTime || parsed.opdStartTime;
    opdEndTime = opdEndTime || parsed.opdEndTime;
  }

  const cleanPhone = (phone || '').replace(/^\+91\s*/, '').trim();

  const payload = {
    firstName: (firstName || '').trim(),
    lastName: lastName ? lastName.trim() : null,
    gender: gender || 'Male',
    specialization: (specialty || specialization || 'Cardiology').trim(),
    yearsOfExperience: Number(experience ?? yearsOfExperience ?? 10),
    qualificationDegree: (qualification || qualificationDegree || 'MBBS').trim(),
    phone: cleanPhone,
    email: (email || '').trim(),
    consultationFee: Number(consultationFee ?? 1000),
    availableDays: Array.isArray(availableDays) ? availableDays : (Array.isArray(selectedDays) ? selectedDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
    opdStartTime: opdStartTime || '09:00',
    opdEndTime: opdEndTime || '14:00',
    opdCabin: (roomNumber || opdCabin || 'OPD Suite 201').trim(),
    dutyStatus: dutyStatus || status || 'On Duty',
    registrationNumber: (registrationNumber || licenseNumber || '').trim() || null,
    username: (username || '').trim(),
    password,
  };
  return payload;
};

export const HMSProvider = ({ children }) => {
  const [patients, setPatients] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_patients_v2');
      return saved ? JSON.parse(saved) : initialPatients;
    } catch {
      return initialPatients;
    }
  });

  const [doctors, setDoctors] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_doctors_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = parsed.filter((d) => !d.profilePending && d.id !== 'doc-user-29');
          if (clean.length > 0) return clean.map(normalizeDoctorRecord);
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorsError, setDoctorsError] = useState(null);

  const [pharmacists, setPharmacists] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_pharmacists_v2');
      return saved ? JSON.parse(saved) : initialPharmacists;
    } catch {
      return initialPharmacists;
    }
  });

  const [loadingPharmacists, setLoadingPharmacists] = useState(false);
  const [pharmacistsError, setPharmacistsError] = useState(null);
  const [selectedPharmacistForDetail, setSelectedPharmacistForDetail] = useState(null);

  const [wardBeds, setWardBeds] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_beds_v2');
      return saved ? JSON.parse(saved) : initialWardBeds;
    } catch {
      return initialWardBeds;
    }
  });

  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_appointments_v2');
      return saved ? JSON.parse(saved) : initialAppointments;
    } catch {
      return initialAppointments;
    }
  });

  const [rolesConfig, setRolesConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_roles_v2');
      return saved ? JSON.parse(saved) : initialRolesConfig;
    } catch {
      return initialRolesConfig;
    }
  });

  const [hospitalUsers, setHospitalUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_users_v2');
      return saved ? JSON.parse(saved) : initialHospitalUsers;
    } catch {
      return initialHospitalUsers;
    }
  });

  const [pharmacyItems] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_pharmacy_v2');
      return saved ? JSON.parse(saved) : initialPharmacyItems;
    } catch {
      return initialPharmacyItems;
    }
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_audit_logs_v2');
      return saved ? JSON.parse(saved) : initialAuditLogs;
    } catch {
      return initialAuditLogs;
    }
  });

  const [activePortal, setActivePortal] = useState('superadmin');
  const [activeModule, setActiveModule] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [isPharmacistModalOpen, setIsPharmacistModalOpen] = useState(false);
  const [selectedPatientForDetail, setSelectedPatientForDetail] = useState(null);
  const [selectedDoctorForDetail, setSelectedDoctorForDetail] = useState(null);
  const [doctorToEdit, setDoctorToEdit] = useState(null);

  const [toast, setToast] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('lunar_patients_v2', JSON.stringify(patients));
    } catch (e) {
      console.error(e);
    }
  }, [patients]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_doctors_v2', JSON.stringify(doctors));
    } catch (e) {
      console.error(e);
    }
  }, [doctors]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_pharmacists_v2', JSON.stringify(pharmacists));
    } catch (e) {
      console.error(e);
    }
  }, [pharmacists]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_beds_v2', JSON.stringify(wardBeds));
    } catch (e) {
      console.error(e);
    }
  }, [wardBeds]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_appointments_v2', JSON.stringify(appointments));
    } catch (e) {
      console.error(e);
    }
  }, [appointments]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_roles_v2', JSON.stringify(rolesConfig));
    } catch (e) {
      console.error(e);
    }
  }, [rolesConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_users_v2', JSON.stringify(hospitalUsers));
    } catch (e) {
      console.error(e);
    }
  }, [hospitalUsers]);

  useEffect(() => {
    try {
      localStorage.setItem('lunar_audit_logs_v2', JSON.stringify(auditLogs));
    } catch (e) {
      console.error(e);
    }
  }, [auditLogs]);

  // Memoized Indian Rupee (₹) formatter helper
  const formatINR = useCallback((amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  }, []);

  const showToast = useCallback((title, message, type = 'success') => {
    const id = Date.now().toString();
    setToast({ id, title, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const logAudit = useCallback((category, action, details) => {
    let currentUser = null;
    try {
      const savedUser = sessionStorage.getItem('authUser');
      currentUser = savedUser ? JSON.parse(savedUser) : null;
    } catch {
      currentUser = null;
    }
    const actorName = getUserDisplayName(currentUser);
    const roleLabel = formatRoleLabel(currentUser?.role);

    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      actor: `${actorName} (${roleLabel})`,
      role: currentUser?.role || 'super_admin',
      action,
      details,
      category,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  }, []);

  // Safe appointments updater that bails out if the incoming data is identical
  const updateAppointments = useCallback((newAppointments) => {
    setAppointments((prev) => {
      const next = typeof newAppointments === 'function' ? newAppointments(prev) : newAppointments;
      if (!Array.isArray(prev) || !Array.isArray(next)) return next;
      if (
        prev.length === next.length &&
        prev.every(
          (item, idx) =>
            item?.id === next[idx]?.id &&
            item?.status === next[idx]?.status &&
            item?.appointmentDateTime === next[idx]?.appointmentDateTime
        )
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  // Patient Registration (POST /patient-auth/register with SuperAdmin Bearer token).
  // Creates both login account and patient profile in one single call.
  // Real backend IDs (UserId, PatientId, PatientMRN) are captured and kept distinct.
  const registerPatient = async (patientData) => {
    const payload = buildPatientRegistrationPayload(patientData);

    let responseData;
    try {
      const response = await axiosInstance.post('/patient-auth/register', payload);
      responseData = response.data?.data || response.data;
    } catch (error) {
      const { message, fieldErrors, status } = extractApiError(error, 'Could not register patient.');
      if (status === 401) {
        showToast('Session Expired', 'Super Admin session has expired. Please log in again.', 'error');
      } else if (status === 403) {
        showToast('Unauthorized', 'Super Admin privileges required to register patient through this console.', 'error');
      } else if (status === 409) {
        showToast('Duplicate Patient', message || 'A patient with this username, email, or phone already exists.', 'error');
      } else {
        showToast('Patient Registration Failed', message, 'error');
      }
      const err = new Error(message);
      err.fieldErrors = fieldErrors;
      err.status = status;
      throw err;
    }

    const realUserId = String(responseData?.UserId || responseData?.userId || '');
    const realPatientId = String(responseData?.PatientId || responseData?.patientId || '');
    const realMRN = String(responseData?.PatientMRN || responseData?.patientMRN || responseData?.mrn || '');

    const nowStr = new Date().toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newPatient = {
      ...patientData,
      username: payload.username,
      email: payload.email,
      name: payload.fullName,
      fullName: payload.fullName,
      phone: payload.phone,
      address: payload.address,
      gender: payload.gender,
      dob: payload.dateOfBirth,
      bloodGroup: payload.bloodGroup,
      relative: {
        name: payload.relativeName,
        relationship: payload.relativeRelationship,
        phone: payload.relativePhone,
      },
      userId: realUserId,
      UserId: realUserId,
      id: realPatientId || realUserId,
      PatientId: realPatientId,
      mrn: realMRN,
      PatientMRN: realMRN,
      registeredAt: nowStr,
    };

    setPatients((prev) => [newPatient, ...prev]);

    if (patientData.admissionType === 'Inpatient' && patientData.wardBed) {
      setWardBeds((prev) =>
        prev.map((bed) => {
          if (bed.bedNumber === patientData.wardBed || `${bed.ward} - ${bed.bedNumber}` === patientData.wardBed) {
            return {
              ...bed,
              status: 'Occupied',
              patientId: realPatientId || realUserId,
              patientName: payload.fullName,
              admittedAt: nowStr,
            };
          }
          return bed;
        })
      );
    }

    logAudit(
      'Patient',
      'Patient Registered at Lunar Hospitals',
      `Registered ${newPatient.name} (${realMRN || 'ID: ' + realPatientId}) with login username '${newPatient.username}' and attendant ${newPatient.relative?.name}.`
    );

    showToast(
      'Patient Registered Successfully',
      `MRN: ${realMRN || 'Generated'} · Patient ID: ${realPatientId} · User ID: ${realUserId}`,
      'success'
    );

    return newPatient;
  };

  const updatePatient = (id, updates) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updates };
          logAudit('Patient', 'Patient Record Updated', `Updated clinical info for ${p.name} (${p.mrn}) at Lunar Hospitals`);
          return updated;
        }
        return p;
      })
    );
    showToast('Record Updated', 'Patient details updated in Lunar Hospitals database.', 'info');
  };

  const dischargePatient = (id) => {
    const patient = patients.find((p) => p.id === id);
    if (!patient) return;

    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Discharged', wardBed: undefined } : p))
    );

    setWardBeds((prev) =>
      prev.map((bed) =>
        bed.patientId === id ? { ...bed, status: 'Cleaning', patientId: undefined, patientName: undefined } : bed
      )
    );

    logAudit('Patient', 'Patient Discharged', `Discharged ${patient.name} (${patient.mrn}) from ${patient.department}`);
    showToast('Patient Discharged', `${patient.name} successfully discharged. Assigned bed marked for cleaning.`, 'info');
  };

  // Fetch Doctors roster from CareSphere HIMS (GET /doctor-profiles)
  const fetchDoctors = useCallback(async () => {
    setLoadingDoctors(true);
    setDoctorsError(null);
    try {
      const list = await doctorProfileService.getDoctorProfiles();
      if (Array.isArray(list) && list.length > 0) {
        const normalized = list.map(normalizeDoctorRecord);
        setDoctors(normalized);
        return normalized;
      }
      setDoctors([]);
      return [];
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Failed to fetch doctor roster from backend.');
      setDoctorsError(parsed);
      setDoctors([]);
      return [];
    } finally {
      setLoadingDoctors(false);
    }
  }, []);

  // View one doctor profile (Super Admin: GET /doctor-profiles/:key)
  const getDoctorDetailsByKey = useCallback(async (key) => {
    try {
      const data = await doctorProfileService.getDoctorProfileByKey(key);
      return normalizeDoctorRecord(data);
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Failed to fetch doctor details.');
      throw parsed;
    }
  }, []);

  // Fetch Pharmacists from CareSphere HIMS (GET /superadmin/pharmacists)
  const fetchPharmacists = useCallback(async () => {
    setLoadingPharmacists(true);
    setPharmacistsError(null);
    try {
      const res = await pharmacistService.getPharmacists();
      if (Array.isArray(res.pharmacists)) {
        setPharmacists(res.pharmacists);
      }
      return res.pharmacists;
    } catch (err) {
      const parsed = extractPharmacistApiError(err, 'Failed to fetch pharmacists roster.');
      setPharmacistsError(parsed);
      return [];
    } finally {
      setLoadingPharmacists(false);
    }
  }, []);

  // Fetch initial rosters on mount
  useEffect(() => {
    fetchDoctors();
    fetchPharmacists();
  }, [fetchDoctors, fetchPharmacists]);

  // Doctor Registration (CareSphere HIMS API):
  // Single call: POST /doctor-auth/register creates login account + profile in one request.
  // Backend returns DoctorId and UserId, which are captured and kept distinct.
  const registerDoctor = async (doctorData) => {
    const payload = buildDoctorRegistrationPayload(doctorData);

    let result;
    try {
      result = await doctorProfileService.registerDoctor(payload);
    } catch (error) {
      const parsed = extractDoctorApiError(error, 'Could not register doctor.');
      showToast('Doctor Registration Failed', parsed.message, 'error');
      const err = new Error(parsed.message);
      err.fieldErrors = parsed.fieldErrors;
      err.status = parsed.status;
      throw err;
    }

    const { doctorId, userId } = result;

    const normalizedNewDoctor = normalizeDoctorRecord({
      ...payload,
      id: doctorId || `doc-${Date.now()}`,
      DoctorId: doctorId,
      doctorId: doctorId,
      UserId: userId,
      userId: userId,
      joinedDate: new Date().toISOString().split('T')[0],
      patientsCountToday: 0,
    });

    setDoctors((prev) => [normalizedNewDoctor, ...prev]);

    logAudit(
      'Doctor',
      'Doctor Registered at Lunar Hospitals',
      `Registered ${normalizedNewDoctor.name} (${normalizedNewDoctor.doctorCode}) in ${normalizedNewDoctor.specialty} with login '${normalizedNewDoctor.username}' (Doctor ID #${doctorId}, User ID #${userId}). Contact: ${payload.phone}`
    );

    showToast(
      'Doctor Registered Successfully',
      `${normalizedNewDoctor.name} registered (Doctor ID: #${doctorId || 'Generated'}, User ID: #${userId || 'Generated'}) with portal login '${normalizedNewDoctor.username}'.`,
      'success'
    );

    // Refresh live list if backend is reachable
    try {
      await fetchDoctors();
    } catch {}

    return normalizedNewDoctor;
  };

  // Update Doctor Profile (Super Admin: PUT /doctor-profiles/:key)
  // Sends complete payload without username/password
  const updateDoctor = async (keyOrId, updates) => {
    const existing = doctors.find(
      (d) => d.id === keyOrId || d.DoctorId === keyOrId || d.doctorId === keyOrId || d.username === keyOrId
    );
    const key = existing?.DoctorId || existing?.doctorId || existing?.username || keyOrId;
    const merged = { ...existing, ...updates };

    let opdStartTime = merged.opdStartTime ? convertTo24Hour(merged.opdStartTime) : '';
    let opdEndTime = merged.opdEndTime ? convertTo24Hour(merged.opdEndTime) : '';
    if (!opdStartTime || !opdEndTime) {
      const parsed = parseTimeRangeTo24H(merged.opdTimings);
      opdStartTime = opdStartTime || parsed.opdStartTime;
      opdEndTime = opdEndTime || parsed.opdEndTime;
    }

    const cleanPhone = String(merged.phone || '').replace(/^\+91\s*/, '').trim();

    let fName = merged.firstName;
    let lName = merged.lastName;
    if (!fName && merged.name) {
      const cleanName = merged.name.replace(/^Dr\.?\s*/i, '').trim();
      const parts = cleanName.split(' ');
      fName = parts[0] || 'Doctor';
      lName = parts.slice(1).join(' ') || null;
    }

    const payload = {
      firstName: fName || 'Doctor',
      lastName: lName !== undefined ? lName : null,
      gender: merged.gender || 'Male',
      specialization: merged.specialization || merged.specialty || 'General Medicine',
      yearsOfExperience: Number(merged.yearsOfExperience ?? merged.experience ?? 0),
      qualificationDegree: merged.qualificationDegree || merged.qualification || 'MBBS',
      phone: cleanPhone,
      email: merged.email || '',
      consultationFee: Number(merged.consultationFee || 0),
      availableDays: Array.isArray(merged.availableDays) ? merged.availableDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      opdStartTime: opdStartTime || '09:00',
      opdEndTime: opdEndTime || '14:00',
      opdCabin: merged.opdCabin || merged.roomNumber || 'OPD Suite 201',
      dutyStatus: merged.dutyStatus || merged.status || 'On Duty',
      registrationNumber: merged.registrationNumber || merged.licenseNumber || null,
    };

    try {
      await doctorProfileService.updateDoctorProfileByKey(key, payload);
      showToast('Doctor Updated', 'Doctor credentials and consultation fees updated.', 'info');
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Failed to update doctor profile.');
      showToast('Update Failed', parsed.message, 'error');
      throw parsed;
    }

    // Refresh list from backend or update locally
    try {
      await fetchDoctors();
    } catch {
      setDoctors((prev) =>
        prev.map((d) => {
          if (d.id === keyOrId || d.DoctorId === keyOrId || d.doctorId === keyOrId) {
            return normalizeDoctorRecord({ ...d, ...merged, ...payload });
          }
          return d;
        })
      );
    }

    logAudit('Doctor', 'Doctor Roster Updated', `Updated schedule and details for ${merged.name || key}`);
  };

  // Delete Doctor (Super Admin: DELETE /doctor-profiles/:key)
  const deleteDoctor = async (keyOrId) => {
    const existing = doctors.find((d) => d.id === keyOrId || d.DoctorId === keyOrId || d.doctorId === keyOrId);
    const key = existing?.DoctorId || existing?.doctorId || existing?.username || keyOrId;

    try {
      await doctorProfileService.deleteDoctorProfileByKey(key);
      showToast('Doctor Deactivated', `${existing?.name || 'Doctor'} removed from active roster.`, 'warning');
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Failed to delete doctor.');
      showToast('Deactivation Failed', parsed.message, 'error');
      throw parsed;
    }

    setDoctors((prev) =>
      prev.filter(
        (d) =>
          d.id !== keyOrId &&
          d.DoctorId !== keyOrId &&
          d.doctorId !== keyOrId &&
          d.id !== key &&
          d.DoctorId !== key &&
          d.doctorId !== key &&
          d.username !== key
      )
    );
    logAudit('Doctor', 'Doctor Removed', `Deactivated ${existing?.name || keyOrId} from Lunar Hospitals roster`);
  };

  // Pharmacist Registration (CareSphere HIMS API):
  // Single call: POST /pharmacist-auth/register creates login account + profile in one request.
  // Backend returns PharmacistId and UserId, which are captured and kept distinct.
  const registerPharmacist = async (pharmacistData) => {
    const {
      username,
      email,
      password,
      firstName,
      lastName,
      phone,
      shiftStartTime,
      shiftEndTime,
      name,
    } = pharmacistData;

    let fName = firstName;
    let lName = lastName;
    if (!fName && name) {
      const parts = name.trim().split(' ');
      fName = parts[0] || 'Pharmacist';
      lName = parts.slice(1).join(' ') || null;
    }

    const cleanPhone = (phone || '').replace(/^\+91\s*/, '').trim();

    let res;
    try {
      res = await pharmacistService.registerPharmacist({
        firstName: fName,
        lastName: lName,
        phone: cleanPhone,
        email: email.trim(),
        shiftStartTime: shiftStartTime || '09:00',
        shiftEndTime: shiftEndTime || '17:00',
        username: username.trim(),
        password,
      });
    } catch (error) {
      const parsed = extractPharmacistApiError(error, 'Could not register pharmacist.');
      showToast('Pharmacist Registration Failed', parsed.message, 'error');
      const err = new Error(parsed.message);
      err.fieldErrors = parsed.fieldErrors;
      err.status = parsed.status;
      throw err;
    }

    const createdPharmacistId = res.pharmacistId;
    const accountUserId = res.userId;

    const fullName = `${fName} ${lName || ''}`.trim();
    const codeNum = Math.floor(5010 + Math.random() * 500);
    const pharmacistCode = `LH-PHM-${codeNum}`;

    const newPharmacist = {
      PharmacistId: createdPharmacistId,
      pharmacistId: createdPharmacistId,
      id: createdPharmacistId ? String(createdPharmacistId) : `phm-${Date.now()}`,
      UserId: accountUserId,
      userId: accountUserId,
      Username: username.trim(),
      username: username.trim(),
      Email: email.trim(),
      email: email.trim(),
      FirstName: fName,
      firstName: fName,
      LastName: lName,
      lastName: lName,
      name: fullName,
      Phone: cleanPhone,
      phone: cleanPhone,
      ShiftStartTime: shiftStartTime || '09:00',
      shiftStartTime: shiftStartTime || '09:00',
      ShiftEndTime: shiftEndTime || '17:00',
      shiftEndTime: shiftEndTime || '17:00',
      pharmacistCode,
      IsActive: true,
    };

    setPharmacists((prev) => [newPharmacist, ...prev]);

    logAudit(
      'Pharmacist',
      'Pharmacist Registered at Lunar Hospitals',
      `Registered ${fullName} (Pharmacist ID #${createdPharmacistId}, User ID #${accountUserId}) with login '${username.trim()}'. Shift: ${shiftStartTime || '09:00'} - ${shiftEndTime || '17:00'}. Contact: ${cleanPhone}`
    );

    showToast(
      'Pharmacist Registered Successfully',
      `${fullName} registered as Pharmacist #${createdPharmacistId} (User ID #${accountUserId}) with portal login '${username.trim()}'.`,
      'success'
    );

    // Refresh live pharmacists list from backend if reachable
    try {
      await fetchPharmacists();
    } catch {}

    return newPharmacist;
  };

  // Update Pharmacist Profile (SuperAdmin)
  const updatePharmacist = async (pharmacistId, updateData) => {
    try {
      if (updateData.firstName || updateData.phone) {
        await pharmacistService.updatePharmacistByPharmacistId(pharmacistId, {
          firstName: updateData.firstName,
          lastName: updateData.lastName,
          phone: updateData.phone,
          email: updateData.email,
        });
      }

      if (updateData.userId && (updateData.shiftStartTime || updateData.shiftEndTime)) {
        await pharmacistService.updatePharmacistProfileByUserId({
          userId: Number(updateData.userId),
          firstName: updateData.firstName,
          lastName: updateData.lastName,
          phone: updateData.phone,
          shiftStartTime: updateData.shiftStartTime,
          shiftEndTime: updateData.shiftEndTime,
        });
      }

      await fetchPharmacists();
      showToast('Pharmacist Updated', 'Pharmacist details saved successfully.', 'success');
    } catch (err) {
      const parsed = extractPharmacistApiError(err, 'Failed to update pharmacist record.');
      showToast('Update Failed', parsed.message, 'error');
      throw parsed;
    }
  };

  // Ward & Bed Actions
  const allocateBed = (bedId, patientId) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;

    setWardBeds((prev) =>
      prev.map((bed) => {
        if (bed.id === bedId) {
          return {
            ...bed,
            status: 'Occupied',
            patientId,
            patientName: patient.name,
            admittedAt: new Date().toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
          };
        }
        return bed;
      })
    );

    const targetBed = wardBeds.find((b) => b.id === bedId);
    const bedLabel = targetBed ? `${targetBed.ward} - ${targetBed.bedNumber}` : 'Bed';

    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, status: 'Admitted', wardBed: bedLabel } : p))
    );

    logAudit('Ward', 'Bed Allocated', `Allocated ${bedLabel} to patient ${patient.name} (${patient.mrn})`);
    showToast('Bed Allocated', `${patient.name} assigned to ${bedLabel}.`, 'success');
  };

  const releaseBed = (bedId) => {
    const targetBed = wardBeds.find((b) => b.id === bedId);
    if (!targetBed) return;

    if (targetBed.patientId) {
      setPatients((prev) =>
        prev.map((p) => (p.id === targetBed.patientId ? { ...p, wardBed: undefined } : p))
      );
    }

    setWardBeds((prev) =>
      prev.map((bed) => (bed.id === bedId ? { ...bed, status: 'Available', patientId: undefined, patientName: undefined, admittedAt: undefined } : bed))
    );

    logAudit('Ward', 'Bed Released', `Released ${targetBed.ward} - ${targetBed.bedNumber} into available pool`);
    showToast('Bed Released', `${targetBed.ward} - ${targetBed.bedNumber} is now available.`, 'info');
  };

  const updateBedStatus = (bedId, status) => {
    setWardBeds((prev) =>
      prev.map((bed) => (bed.id === bedId ? { ...bed, status } : bed))
    );
  };

  // Appointment Actions
  const scheduleAppointment = (aptData) => {
    const aptNum = `LH-APT-${Math.floor(9200 + Math.random() * 800)}`;
    const token = appointments.filter((a) => a.doctorId === aptData.doctorId && a.date === aptData.date).length + 1;
    const newApt = {
      ...aptData,
      id: `apt-${Date.now()}`,
      appointmentNumber: aptNum,
      tokenNumber: token,
    };
    setAppointments((prev) => [newApt, ...prev]);
    logAudit('Clinical', 'OPD Appointment Booked', `Booked Token #${token} (${aptNum}) for ${newApt.patientName} with ${newApt.doctorName}`);
    showToast('Appointment Scheduled', `Token #${token} issued for ${newApt.patientName} with ${newApt.doctorName}.`, 'success');
  };

  const updateAppointmentStatus = (id, status) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status } : apt))
    );
  };

  // Enhanced Roles & Department Access Actions
  const createRole = (newRole) => {
    setRolesConfig((prev) => [...prev, newRole]);
    logAudit('RBAC', 'Custom Role Created', `Created custom role '${newRole.roleName}' (${newRole.roleKey}) with department access mappings`);
    showToast('Role Created', `Role '${newRole.roleName}' has been configured and is available for user assignment.`, 'success');
  };

  const updateRole = (roleKey, updates) => {
    setRolesConfig((prev) =>
      prev.map((r) => (r.roleKey === roleKey ? { ...r, ...updates } : r))
    );
    logAudit('RBAC', 'Role Definition Updated', `Modified configuration for role '${roleKey}'`);
    showToast('Role Updated', `Configuration updated for ${roleKey}.`, 'info');
  };

  const deleteRole = (roleKey) => {
    const role = rolesConfig.find((r) => r.roleKey === roleKey);
    if (!role) return false;
    if (role.isSystemRole || roleKey === 'superadmin') {
      showToast('Action Denied', 'System core roles cannot be deleted.', 'error');
      return false;
    }
    setRolesConfig((prev) => prev.filter((r) => r.roleKey !== roleKey));
    logAudit('RBAC', 'Role Deleted', `Removed role '${role.roleName}' (${roleKey}) from Lunar Hospitals system`);
    showToast('Role Deleted', `Role ${role.roleName} deleted.`, 'warning');
    return true;
  };

  const updateRolePermission = (roleKey, permissionKey, value) => {
    setRolesConfig((prev) =>
      prev.map((role) => {
        if (role.roleKey === roleKey) {
          return {
            ...role,
            permissions: {
              ...role.permissions,
              [permissionKey]: value,
            },
          };
        }
        return role;
      })
    );
    logAudit('RBAC', 'Permission Policy Modified', `Modified '${permissionKey}' to ${value} for role '${roleKey}'`);
    showToast('Permissions Updated', `Access permission updated for ${roleKey}.`, 'info');
  };

  const updateDepartmentAccess = (roleKey, department, accessLevel) => {
    setRolesConfig((prev) =>
      prev.map((role) => {
        if (role.roleKey === roleKey) {
          return {
            ...role,
            departmentAccess: {
              ...role.departmentAccess,
              [department]: accessLevel,
            },
          };
        }
        return role;
      })
    );
    logAudit('RBAC', 'Department Access Mapped', `Mapped department '${department}' to level '${accessLevel}' for role '${roleKey}'`);
    showToast('Department Access Updated', `${roleKey} mapped to '${accessLevel}' in ${department}.`, 'info');
  };

  const bulkUpdateDepartmentAccess = (roleKey, accessLevel) => {
    setRolesConfig((prev) =>
      prev.map((role) => {
        if (role.roleKey === roleKey) {
          const updatedDepts = {};
          HOSPITAL_DEPARTMENTS.forEach((dept) => {
            updatedDepts[dept] = accessLevel;
          });
          return {
            ...role,
            departmentAccess: updatedDepts,
          };
        }
        return role;
      })
    );
    logAudit('RBAC', 'Bulk Department Access Updated', `Applied '${accessLevel}' across all departments for role '${roleKey}'`);
    showToast('Department Mapping Updated', `All departments set to '${accessLevel}' for ${roleKey}.`, 'info');
  };

  // Hospital Personnel Management
  const assignUserRole = (userId, newRoleKey, assignedDepartments) => {
    setHospitalUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            roleKey: newRoleKey,
            assignedDepartments,
          };
        }
        return u;
      })
    );

    const user = hospitalUsers.find((u) => u.id === userId);
    logAudit('RBAC', 'User Role & Department Reassigned', `Reassigned user ${user?.name} (${user?.employeeCode}) to role '${newRoleKey}' with departments: ${assignedDepartments.join(', ')}`);
    showToast('Personnel Mapping Updated', `${user?.name} reassigned to ${newRoleKey} with department scope.`, 'success');
  };

  const addUser = (userData) => {
    const newUser = {
      ...userData,
      id: `user-${Date.now()}`,
    };
    setHospitalUsers((prev) => [...prev, newUser]);
    logAudit('RBAC', 'Hospital Staff Added', `Added ${newUser.name} as ${newUser.roleKey}`);
    showToast('Staff Added', `${newUser.name} added to Lunar Hospitals directory.`, 'success');
  };

  const resetToDefaultData = () => {
    setPatients(initialPatients);
    fetchDoctors();
    setPharmacists(initialPharmacists);
    setWardBeds(initialWardBeds);
    setAppointments(initialAppointments);
    setRolesConfig(initialRolesConfig);
    setHospitalUsers(initialHospitalUsers);
    setAuditLogs(initialAuditLogs);
    showToast('Reset Complete', 'Lunar Hospitals dataset restored to baseline.', 'info');
  };

  const contextValue = useMemo(
    () => ({
      patients,
      doctors,
      pharmacists,
      wardBeds,
      appointments,
      setAppointments: updateAppointments,
      rolesConfig,
      hospitalUsers,
      pharmacyItems,
      auditLogs,
      logAudit,
      activePortal,
      setActivePortal,
      activeModule,
      setActiveModule,
      searchQuery,
      setSearchQuery,
      isPatientModalOpen,
      setIsPatientModalOpen,
      isDoctorModalOpen,
      setIsDoctorModalOpen,
      isPharmacistModalOpen,
      setIsPharmacistModalOpen,
      loadingDoctors,
      doctorsError,
      fetchDoctors,
      loadingPharmacists,
      pharmacistsError,
      fetchPharmacists,
      selectedPharmacistForDetail,
      setSelectedPharmacistForDetail,
      updatePharmacist,
      selectedPatientForDetail,
      setSelectedPatientForDetail,
      selectedDoctorForDetail,
      setSelectedDoctorForDetail,
      doctorToEdit,
      setDoctorToEdit,
      toast,
      showToast,
      dismissToast,
      registerPatient,
      updatePatient,
      dischargePatient,
      registerDoctor,
      updateDoctor,
      deleteDoctor,
      getDoctorDetailsByKey,
      registerPharmacist,
      allocateBed,
      releaseBed,
      updateBedStatus,
      scheduleAppointment,
      updateAppointmentStatus,
      createRole,
      updateRole,
      deleteRole,
      updateRolePermission,
      updateDepartmentAccess,
      bulkUpdateDepartmentAccess,
      assignUserRole,
      addUser,
      formatINR,
      resetToDefaultData,
    }),
    [
      patients,
      doctors,
      loadingDoctors,
      doctorsError,
      fetchDoctors,
      pharmacists,
      loadingPharmacists,
      pharmacistsError,
      fetchPharmacists,
      selectedPharmacistForDetail,
      updatePharmacist,
      wardBeds,
      appointments,
      updateAppointments,
      rolesConfig,
      hospitalUsers,
      pharmacyItems,
      auditLogs,
      logAudit,
      activePortal,
      activeModule,
      searchQuery,
      isPatientModalOpen,
      isDoctorModalOpen,
      isPharmacistModalOpen,
      selectedPatientForDetail,
      selectedDoctorForDetail,
      doctorToEdit,
      setDoctorToEdit,
      toast,
      showToast,
      dismissToast,
      registerPatient,
      updatePatient,
      dischargePatient,
      registerDoctor,
      updateDoctor,
      deleteDoctor,
      getDoctorDetailsByKey,
      registerPharmacist,
      allocateBed,
      releaseBed,
      updateBedStatus,
      scheduleAppointment,
      updateAppointmentStatus,
      createRole,
      updateRole,
      deleteRole,
      updateRolePermission,
      updateDepartmentAccess,
      bulkUpdateDepartmentAccess,
      assignUserRole,
      addUser,
      formatINR,
      resetToDefaultData,
    ]
  );

  return (
    <HMSContext.Provider value={contextValue}>
      {children}
    </HMSContext.Provider>
  );
};

export const useHMS = () => {
  const context = useContext(HMSContext);
  if (!context) {
    throw new Error('useHMS must be used within an HMSProvider');
  }
  return context;
};
