import React from 'react';
import axiosInstance from '../../../axios/axios';
import { useAdmin } from '../context/AdminContext';
import {
  HMSContext,
  extractApiError,
  buildPatientRegistrationPayload,
  buildDoctorRegistrationPayload,
} from '../../superadmin/context/HMSContext.jsx';
import { PatientRegistrationModal } from '../../superadmin/components/PatientRegistrationModal.jsx';
import { DoctorRegistrationModal } from '../../superadmin/components/DoctorRegistrationModal.jsx';
import { PharmacistRegistrationModal } from '../../superadmin/components/PharmacistRegistrationModal.jsx';
import { doctorProfileService, extractDoctorApiError } from '../../../services/doctorProfileService.js';
import { pharmacistService, extractPharmacistApiError } from '../../../services/pharmacistService.js';

// Reuses the Super Admin registration modals by feeding them an admin-backed HMSContext value.
// ponytail: only the fields these three modals read from useHMS() are provided.
export const AdminRegistrationModals = () => {
  const {
    patients = [],
    doctors,
    isPatientModalOpen,
    setIsPatientModalOpen,
    isDoctorModalOpen,
    setIsDoctorModalOpen,
    isPharmacistModalOpen,
    setIsPharmacistModalOpen,
    fetchPatients,
    fetchDoctors,
    fetchPharmacists,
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
    try {
      await axiosInstance.post('/patient-auth/register', payload);
    } catch (error) {
      fail('Patient Registration Failed', extractApiError(error, 'Could not register patient.'));
    }
    logAudit('Patient', 'Patient Registered', `Registered ${payload.fullName} with login '${payload.username}'.`);
    showToast('Patient Registered Successfully', `${payload.fullName} registered with portal login '${payload.username}'.`);
    fetchPatients();
  };

  const registerDoctor = async (doctorData) => {
    const payload = buildDoctorRegistrationPayload(doctorData);
    try {
      await doctorProfileService.registerDoctor(payload);
    } catch (error) {
      fail('Doctor Registration Failed', extractDoctorApiError(error, 'Could not register doctor.'));
    }
    const name = `Dr. ${payload.firstName}${payload.lastName ? ' ' + payload.lastName : ''}`;
    logAudit('Doctor', 'Doctor Registered', `Registered ${name} in ${payload.specialization} with login '${payload.username}'.`);
    showToast('Doctor Registered Successfully', `${name} registered with portal login '${payload.username}'.`);
    fetchDoctors();
  };

  const registerPharmacist = async (data) => {
    try {
      await pharmacistService.registerPharmacist(data);
    } catch (error) {
      fail('Pharmacist Registration Failed', extractPharmacistApiError(error, 'Could not register pharmacist.'));
    }
    const name = `${data.firstName} ${data.lastName || ''}`.trim();
    logAudit('Pharmacist', 'Pharmacist Registered', `Registered ${name} with login '${data.username}'.`);
    showToast('Pharmacist Registered Successfully', `${name} registered with portal login '${data.username}'.`);
    fetchPharmacists();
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
    isDoctorModalOpen,
    setIsDoctorModalOpen,
    isPharmacistModalOpen,
    setIsPharmacistModalOpen,
    registerPatient,
    registerDoctor,
    registerPharmacist,
    doctors: doctorOptions,
    patients,
    wardBeds: [], // ponytail: no ward/bed API for admin yet
    doctorToEdit: null,
    setDoctorToEdit: () => {},
    updateDoctor: async () => {},
  };

  return (
    <HMSContext.Provider value={value}>
      <PatientRegistrationModal />
      <DoctorRegistrationModal />
      <PharmacistRegistrationModal />
    </HMSContext.Provider>
  );
};
