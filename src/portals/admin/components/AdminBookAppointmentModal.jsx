import React from 'react';
import { useAdmin } from '../context/AdminContext';
import adminService from '../services/adminService';
import { BookAppointmentModal } from '../../../components/appointments/BookAppointmentModal';

// Admin's patient search: GET /admin-profile/patients?search=
const searchPatients = async (q) => (await adminService.getPatientsPage({ page: 1, pageSize: 8, search: q })).items;

// The shared Book Appointment popup (same as Super Admin) on the Admin APIs: POST /admin/appointments
export const AdminBookAppointmentModal = () => {
  const {
    isBookingModalOpen,
    setIsBookingModalOpen,
    bookingPatient,
    setBookingPatient,
    setAppointmentsVersion,
    showToast,
    logAudit,
  } = useAdmin();
  return (
    <BookAppointmentModal
      isOpen={isBookingModalOpen}
      initialPatient={bookingPatient} // set by the Patient Management row button; null elsewhere
      onClose={() => {
        setIsBookingModalOpen(false);
        setBookingPatient(null);
      }}
      searchPatients={searchPatients}
      bookAppointment={adminService.bookAppointment}
      onBooked={() => setAppointmentsVersion((v) => v + 1)}
      showToast={showToast}
      logAudit={logAudit}
    />
  );
};

export default AdminBookAppointmentModal;
