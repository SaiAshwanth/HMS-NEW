import React, { useState, useEffect } from 'react';
import adminService from '../services/adminService';
import { useAdmin } from '../context/AdminContext';
import {
  HMSContext,
  extractApiError,
  buildPatientRegistrationPayload,
} from '../../superadmin/context/HMSContext.jsx';
import { PatientRegistrationModal } from '../../superadmin/components/PatientRegistrationModal.jsx';

// Reuses the Super Admin patient registration modal (UI only) by feeding it an admin-backed HMSContext value.
// The request goes to POST /patient-auth/register with the Admin token.
// Doctor and pharmacist registration are Super Admin only.
// ponytail: only the fields this modal reads from useHMS() are provided.
// Patient modal's doctor dropdown expects { id, name, specialty, consultationFee }
const toDoctorOption = (d) => ({
  id: d.doctorId,
  name: d.name,
  specialty: d.specialty,
  consultationFee: d.consultationFee,
});

// Attending Doctor dropdown: GET /doctors?specialization=X. Module-level so the modal's effect sees a stable function.
const fetchDoctorsBySpecialization = async (specialization) =>
  (await adminService.getDoctorsBySpecialization(specialization)).map(toDoctorOption);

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

  // Department / Speciality dropdown: GET /doctors/specializations, loaded each time the form opens
  const [specializations, setSpecializations] = useState([]);
  useEffect(() => {
    if (!isPatientModalOpen) return;
    adminService.getSpecializations().then(setSpecializations).catch(() => setSpecializations([]));
  }, [isPatientModalOpen]);

  const value = {
    isPatientModalOpen,
    setIsPatientModalOpen,
    registerPatient,
    doctors: doctors.map(toDoctorOption),
    specializations,
    fetchDoctorsBySpecialization,
    wardBeds: [], // ponytail: no ward/bed API for admin yet
  };

  return (
    <HMSContext.Provider value={value}>
      <PatientRegistrationModal />
    </HMSContext.Provider>
  );
};
