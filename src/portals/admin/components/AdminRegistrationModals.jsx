import React from 'react';
import adminService from '../services/adminService';
import { useAdmin } from '../context/AdminContext';
import {
  HMSContext,
  extractApiError,
  buildPatientRegistrationPayload,
} from '../../superadmin/context/HMSContext.jsx';
import { PatientRegistrationModal } from '../../superadmin/components/PatientRegistrationModal.jsx';

// Reuses the Super Admin patient registration modal (UI only) by feeding it an admin-backed HMSContext value.
// The request itself goes to the admin endpoint POST /admin-profile/patients.
// Doctor and pharmacist registration are Super Admin only.
// ponytail: only the fields this modal reads from useHMS() are provided.
export const AdminRegistrationModals = () => {
  const {
    patients = [],
    doctors,
    isPatientModalOpen,
    setIsPatientModalOpen,
    fetchPatients,
    showToast,
    logAudit,
  } = useAdmin();

  const fail = (title, parsed) => {
    const toastMsg = parsed.status === 401 ? 'Token missing or expired. Please log in again.' : (parsed.message || 'Registration failed.');
    showToast(title, toastMsg, 'warning');
    const err = new Error(toastMsg);
    err.fieldErrors = parsed.fieldErrors;
    err.status = parsed.status;
    throw err;
  };

  const registerPatient = async (patientData) => {
    const payload = buildPatientRegistrationPayload(patientData);
    // The admin API accepts only Outpatient | Inpatient, and rejects "" for dateOfBirth.
    if (payload.admissionType === 'OPD') payload.admissionType = 'Outpatient';
    if (!['Outpatient', 'Inpatient'].includes(payload.admissionType)) delete payload.admissionType;
    if (!payload.dateOfBirth) delete payload.dateOfBirth;
    try {
      await adminService.registerPatient(payload);
    } catch (error) {
      const parsed = extractApiError(error, 'Could not register patient.');
      showToast('Patient Registration Failed', parsed.message, 'warning');
      const err = new Error(parsed.message);
      err.fieldErrors = parsed.fieldErrors;
      err.status = parsed.status;
      throw err;
    }
    logAudit('Patient', 'Patient Registered', `Registered ${payload.fullName} with login '${payload.username}'.`);
    showToast('Patient Registered Successfully', `${payload.fullName} registered with portal login '${payload.username}'.`);
    fetchPatients();
  };

  // Patient modal's doctor dropdown expects { id, name, specialty, consultationFee }
  const doctorOptions = doctors.map((d) => ({
    id: d.DoctorId ?? d.doctorId ?? d.id,
    name: d.DoctorName || d.name || `Dr. ${d.FirstName || d.firstName || ''} ${d.LastName || d.lastName || ''}`.trim(),
    specialty: d.Specialization || d.specialization || d.specialty || '',
    consultationFee: d.ConsultationFee ?? d.consultationFee ?? '',
  }));

  const value = {
    isPatientModalOpen,
    setIsPatientModalOpen,
    registerPatient,
    doctors: doctorOptions,
    patients,
    wardBeds: [], // ponytail: no ward/bed API for admin yet
  };

  return (
    <HMSContext.Provider value={value}>
      <PatientRegistrationModal />
    </HMSContext.Provider>
  );
};
