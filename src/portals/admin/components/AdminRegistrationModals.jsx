import React from 'react';
import axiosInstance from '../../../axios/axios';
import { useAdmin } from '../context/AdminContext';
import {
  HMSContext,
  extractApiError,
  buildPatientRegistrationPayload,
} from '../../superadmin/context/HMSContext.jsx';
import { PatientRegistrationModal } from '../../superadmin/components/PatientRegistrationModal.jsx';

// Reuses the Super Admin patient registration modal by feeding it an admin-backed HMSContext value.
// Doctor and pharmacist registration are Super Admin only.
// ponytail: only the fields this modal reads from useHMS() are provided.
export const AdminRegistrationModals = () => {
  const {
    doctors,
    isPatientModalOpen,
    setIsPatientModalOpen,
    fetchPatients,
    showToast,
    logAudit,
  } = useAdmin();

  const registerPatient = async (patientData) => {
    const payload = buildPatientRegistrationPayload(patientData);
    try {
      await axiosInstance.post('/patient-auth/register', payload);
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
    wardBeds: [], // ponytail: no ward/bed API for admin yet
  };

  return (
    <HMSContext.Provider value={value}>
      <PatientRegistrationModal />
    </HMSContext.Provider>
  );
};
