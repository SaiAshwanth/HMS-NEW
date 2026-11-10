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
    // The register API now requires firstName (it no longer splits fullName). Empty lastName is left out, not sent as "".
    const [firstName, ...rest] = payload.fullName.split(/\s+/);
    payload.firstName = firstName;
    if (rest.length) payload.lastName = rest.join(' ');
    try {
      await adminService.registerPatient(payload);
    } catch (error) {
      const parsed = extractApiError(error, 'Could not register patient.');
      // List every field error: some API fields (relativeRelationship, doctorId, admissionType...) have no input to show them under
      const details = Object.values(parsed.fieldErrors).join('; ');
      const message = details ? `${parsed.message} ${details}` : parsed.message;
      showToast('Patient Registration Failed', message, 'warning');
      const err = new Error(message);
      // API field names -> the form's input names
      const { fullName, firstName, lastName, dateOfBirth, ...rest } = parsed.fieldErrors;
      const nameError = fullName || firstName || lastName;
      err.fieldErrors = { ...rest, ...(nameError && { name: nameError }), ...(dateOfBirth && { dob: dateOfBirth }) };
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
