import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import axiosInstance from '../../../axios/axios';
import {
  initialPatients,
  initialDoctors,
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

const HMSContext = createContext(undefined);

// Maps the CareSphere API's { success, message, errors: [{field, message}] } envelope into
// a display message plus a field->message map for inline form errors (422 validation).
const extractApiError = (error, fallbackMessage) => {
  const message = error.response?.data?.message || error.message || fallbackMessage;
  const fieldErrors = {};
  (error.response?.data?.errors || []).forEach((e) => {
    if (e?.field) fieldErrors[e.field] = e.message;
  });
  return { message, fieldErrors };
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
          if (clean.length > 0) return clean;
        }
      }
      return initialDoctors;
    } catch {
      return initialDoctors;
    }
  });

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

  // Patient Registration. The API only accepts { username, email, password } for the account
  // (POST /patient-auth/register, no profile endpoint exists) — everything else the admin fills
  // in (DOB, address, relative, clinical notes, etc.) is Lunar-only and stored locally.
  const registerPatient = async (patientData) => {
    const { username, email, password, ...profileData } = patientData;

    let accountUserId;
    try {
      const response = await axiosInstance.post('/api/v1/patient-auth/register', {
        username: username.trim(),
        email: email.trim(),
        password,
      });
      accountUserId = response.data?.data?.UserId;
    } catch (error) {
      const { message, fieldErrors } = extractApiError(error, 'Could not create patient login account.');
      showToast('Patient Registration Failed', message, 'error');
      const err = new Error(message);
      err.fieldErrors = fieldErrors;
      throw err;
    }

    const serial = Math.floor(1000 + Math.random() * 9000);
    const newMRN = `LH-MRN-2026-${serial}`;
    const newId = `pat-${Date.now()}`;
    const nowStr = new Date().toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newPatient = {
      ...profileData,
      username: username.trim(),
      email: email.trim(),
      userId: accountUserId,
      id: newId,
      mrn: newMRN,
      registeredAt: nowStr,
    };

    setPatients((prev) => [newPatient, ...prev]);

    if (profileData.admissionType === 'Inpatient' && profileData.wardBed) {
      setWardBeds((prev) =>
        prev.map((bed) => {
          if (bed.bedNumber === profileData.wardBed || `${bed.ward} - ${bed.bedNumber}` === profileData.wardBed) {
            return {
              ...bed,
              status: 'Occupied',
              patientId: newId,
              patientName: profileData.name,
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
      `Registered ${newPatient.name} (${newMRN}) with login username '${newPatient.username}' and attendant ${newPatient.relative?.name} (${newPatient.relative?.relationship}, ${newPatient.relative?.phone}). Blood Group: ${newPatient.bloodGroup || 'Not specified'}`
    );

    showToast(
      'Patient Registered Successfully',
      `${newPatient.name} assigned Medical Record ID ${newMRN} with portal login '${newPatient.username}'.`,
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

  // Doctor Registration: two real API calls. (1) POST /doctor-auth/register creates the login
  // account from { username, email, password } and returns a UserId. (2) POST /doctor-profiles
  // (SuperAdmin-only) saves the clinical profile against that UserId. Everything else the admin
  // fills in (fee, room, OPD days/timings, license, status) has no backend field and stays local.
  const registerDoctor = async (doctorData) => {
    const { username, email, password, firstName, lastName, phone, specialty, qualification, experience, ...localExtras } = doctorData;

    let accountUserId;
    try {
      const response = await axiosInstance.post('/api/v1/doctor-auth/register', {
        username: username.trim(),
        email: email.trim(),
        password,
      });
      accountUserId = response.data?.data?.UserId;
    } catch (error) {
      const { message, fieldErrors } = extractApiError(error, 'Could not create doctor login account.');
      showToast('Doctor Registration Failed', message, 'error');
      const err = new Error(message);
      err.fieldErrors = fieldErrors;
      throw err;
    }

    let backendDoctorId = null;
    let profileSaveSuccess = false;
    let profileErrorMessage = null;
    try {
      const profileResponse = await axiosInstance.post('/api/v1/doctor-profiles', {
        userId: accountUserId ?? null,
        firstName: firstName.trim(),
        lastName: lastName?.trim() || undefined,
        phone: phone.trim(),
        email: email.trim(),
        qualificationDegree: qualification?.trim() || undefined,
        specialization: specialty || undefined,
        yearsOfExperience: Number.isFinite(experience) ? experience : undefined,
      });

      const pData = profileResponse.data?.data || profileResponse.data;
      backendDoctorId =
        pData?.DoctorId ??
        pData?.doctorId ??
        pData?.Id ??
        pData?.id ??
        null;
      profileSaveSuccess = true;
    } catch (error) {
      const { message } = extractApiError(error, 'Could not save doctor profile details.');
      profileErrorMessage = message;
      showToast('Doctor Profile Save Failed', `Login account was created (User ID #${accountUserId}), but profile details failed to save: ${message}`, 'warning');
    }

    const codeNum = Math.floor(8030 + Math.random() * 500);
    const docCode = `LH-DOC-${codeNum}`;
    const newId = `doc-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    const newDoctor = {
      ...localExtras,
      firstName,
      lastName,
      specialty,
      qualification,
      experience,
      phone: phone.trim(),
      email: email.trim(),
      username: username.trim(),
      userId: accountUserId ? String(accountUserId) : null,
      DoctorId: backendDoctorId ? String(backendDoctorId) : null,
      doctorId: backendDoctorId ? String(backendDoctorId) : null,
      hasBackendProfile: profileSaveSuccess && Boolean(backendDoctorId),
      profileError: profileErrorMessage,
      id: newId,
      doctorCode: docCode,
      joinedDate: today,
      patientsCountToday: 0,
    };

    setDoctors((prev) => [newDoctor, ...prev]);

    logAudit(
      'Doctor',
      'Doctor Registered at Lunar Hospitals',
      `Registered ${newDoctor.name} (${docCode}) in ${newDoctor.specialty} with login username '${newDoctor.username}' (Auth User #${accountUserId}${backendDoctorId ? `, Doctor #${backendDoctorId}` : ''}). ${newDoctor.experience} yrs exp, ${newDoctor.qualification}. Contact: ${newDoctor.phone}`
    );

    showToast(
      'Doctor Registered Successfully',
      `${newDoctor.name} added to Lunar Hospitals ${newDoctor.specialty} roster (${docCode}) with portal login '${newDoctor.username}'.`,
      'success'
    );

    return newDoctor;
  };

  const updateDoctor = (id, updates) => {
    setDoctors((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const updated = { ...d, ...updates };
          logAudit('Doctor', 'Doctor Roster Updated', `Updated schedule and details for ${d.name} (${d.doctorCode})`);
          return updated;
        }
        return d;
      })
    );
    showToast('Doctor Updated', 'Doctor credentials and consultation fees updated.', 'info');
  };

  const deleteDoctor = (id) => {
    const doctor = doctors.find((d) => d.id === id);
    if (!doctor) return;
    setDoctors((prev) => prev.filter((d) => d.id !== id));
    logAudit('Doctor', 'Doctor Removed', `Deactivated ${doctor.name} (${doctor.doctorCode}) from Lunar Hospitals roster`);
    showToast('Doctor Deactivated', `${doctor.name} removed from active roster.`, 'warning');
  };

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

  // Pharmacist Registration (CareSphere HIMS API):
  // 1. POST /pharmacist-auth/register -> returns account UserId
  // 2. POST /superadmin/pharmacists -> creates profile using userId in body -> returns PharmacistId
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

    // Step 1: Create Login Account (POST /pharmacist-auth/register)
    let accountUserId;
    try {
      const accRes = await pharmacistService.registerPharmacistAccount({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      accountUserId = accRes.userId;
    } catch (error) {
      const { message, fieldErrors, status } = extractPharmacistApiError(
        error,
        'Could not create pharmacist login account.'
      );
      showToast('Pharmacist Registration Failed', message, 'error');
      const err = new Error(message);
      err.fieldErrors = fieldErrors;
      err.status = status;
      throw err;
    }

    // Step 2: Create Pharmacist Profile (POST /superadmin/pharmacists)
    let createdPharmacistId;
    try {
      const profRes = await pharmacistService.createPharmacistProfile({
        userId: Number(accountUserId),
        firstName: fName,
        lastName: lName,
        phone: cleanPhone,
        shiftStartTime: shiftStartTime || '09:00',
        shiftEndTime: shiftEndTime || '17:00',
      });
      createdPharmacistId = profRes.pharmacistId;
    } catch (error) {
      const { message, fieldErrors, status } = extractPharmacistApiError(
        error,
        'Account created, but pharmacist profile setup failed.'
      );
      showToast('Profile Creation Failed', message, 'error');
      const err = new Error(message);
      err.fieldErrors = fieldErrors;
      err.status = status;
      throw err;
    }

    // Refresh live pharmacists list from backend
    try {
      await fetchPharmacists();
    } catch {}

    const fullName = `${fName} ${lName || ''}`.trim();
    const codeNum = Math.floor(5010 + Math.random() * 500);
    const pharmacistCode = `LH-PHM-${codeNum}`;

    logAudit(
      'Pharmacist',
      'Pharmacist Registered at Lunar Hospitals',
      `Registered ${fullName} (Pharmacist ID #${createdPharmacistId}, User ID #${accountUserId}) with login '${username.trim()}'. Shift: ${shiftStartTime || '09:00'} - ${shiftEndTime || '17:00'}. Contact: ${cleanPhone}`
    );

    showToast(
      'Pharmacist Registered Successfully',
      `${fullName} registered as Pharmacist #${createdPharmacistId} (Account User #${accountUserId}) with portal login '${username.trim()}'.`,
      'success'
    );

    return {
      PharmacistId: createdPharmacistId,
      UserId: accountUserId,
      Username: username.trim(),
      Email: email.trim(),
      FirstName: fName,
      LastName: lName,
      Phone: cleanPhone,
      ShiftStartTime: shiftStartTime || '09:00',
      ShiftEndTime: shiftEndTime || '17:00',
      pharmacistCode,
      IsActive: true,
    };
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
    setDoctors(initialDoctors);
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
      toast,
      showToast,
      dismissToast,
      registerPatient,
      updatePatient,
      dischargePatient,
      registerDoctor,
      updateDoctor,
      deleteDoctor,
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
      toast,
      showToast,
      dismissToast,
      registerPatient,
      updatePatient,
      dischargePatient,
      registerDoctor,
      updateDoctor,
      deleteDoctor,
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
