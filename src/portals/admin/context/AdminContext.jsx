import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import adminService from '../services/adminService';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel } from '../../../utils/format.jsx';

const AdminContext = createContext(undefined);

// Modules whose backend API isn't built yet: they can't be opened, a popup says so instead.
// ponytail: remove an entry here once its API is integrated
export const PENDING_MODULES = {
  billing: 'Billing & Invoices',
  inventory: 'Medical Inventory',
};

export const AdminProvider = ({ children }) => {
  const { user, logout } = useAuth();

  // Active module navigation
  const [activeModule, setActiveModuleState] = useState('dashboard');
  const [pendingModule, setPendingModule] = useState(null);
  const setActiveModule = useCallback((id) => {
    if (PENDING_MODULES[id]) setPendingModule(id);
    else setActiveModuleState(id);
  }, []);
  const [searchQuery, setSearchQuery] = useState('');

  // Primary API-driven states
  const [patients, setPatients] = useState([]);
  const [patientsTotal, setPatientsTotal] = useState(0);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patientsError, setPatientsError] = useState(null);
  const [patientsStatus, setPatientsStatus] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState(null);
  const [doctorsStatus, setDoctorsStatus] = useState(null);

  const [pharmacists, setPharmacists] = useState([]);
  const [pharmacistsTotal, setPharmacistsTotal] = useState(0);
  const [loadingPharmacists, setLoadingPharmacists] = useState(true);
  const [pharmacistsError, setPharmacistsError] = useState(null);
  const [pharmacistsStatus, setPharmacistsStatus] = useState(null);

  // Management modules states (no backend endpoints yet, so these start empty)
  const [appointments, setAppointments] = useState([]);
  const [billingRecords, setBillingRecords] = useState([]);
  const [pharmacyItems, setPharmacyItems] = useState([]);
  const [labOrders, setLabOrders] = useState([]);
  const [radiologyOrders, setRadiologyOrders] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Selected item detail modals
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientToEdit, setPatientToEdit] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedPharmacist, setSelectedPharmacist] = useState(null);

  // Patient registration modal (shared with the Super Admin portal)
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);

  // Book Appointment modal; appointmentsVersion bumps after each booking so the Appointments list reloads
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingPatient, setBookingPatient] = useState(null); // set when booking from a Patient Management row
  const [appointmentsVersion, setAppointmentsVersion] = useState(0);

  // Appointment counts for the sidebar badge and dashboard card, from GET /admin/appointments
  // (tiny pages, reading meta totals); reload after each booking.
  // ponytail: 7 calls, swap for a summary/counts API when the backend adds one.
  const [appointmentCounts, setAppointmentCounts] = useState({ total: 0, active: 0, upcoming: 0, inConsultation: 0, completed: 0, cancelled: 0 });
  useEffect(() => {
    let alive = true;
    const count = (status) =>
      adminService.getAppointmentsPage({ page: 1, pageSize: 1, status }).then((r) => (status ? r.total : r.overallTotal)).catch(() => 0);
    Promise.all([count(), ...['Scheduled', 'Booked', 'Rescheduled', 'In Consultation', 'Completed', 'Cancelled'].map(count)]).then(
      ([total, scheduled, booked, rescheduled, inConsultation, completed, cancelled]) => {
        if (!alive) return;
        const upcoming = scheduled + booked + rescheduled;
        setAppointmentCounts({ total, active: upcoming + inConsultation, upcoming, inConsultation, completed, cancelled });
      }
    );
    return () => {
      alive = false;
    };
  }, [appointmentsVersion]);

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((title, message, type = 'success') => {
    const id = Date.now().toString();
    setToast({ id, title, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const formatINR = useCallback((amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  }, []);

  const logAudit = useCallback((category, action, details) => {
    const actorName = getUserDisplayName(user);
    const roleLabel = formatRoleLabel(user?.role || 'admin');

    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      actor: `${actorName} (${roleLabel})`,
      action,
      details,
      category,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  }, [user]);

  // Fetch Patients from GET /admin-profile/patients: the newest 10 (dashboard "recent" list) plus the overall count.
  // The Patient Management table pages through the rest itself.
  const fetchPatients = useCallback(async () => {
    setLoadingPatients(true);
    setPatientsError(null);
    try {
      const { items, overallTotal } = await adminService.getPatientsPage({ page: 1, pageSize: 10 });
      setPatients(items);
      setPatientsTotal(overallTotal);
      setPatientsStatus(200);
    } catch (err) {
      const status = err.response?.status;
      setPatientsStatus(status || 500);
      if (status === 401) {
        setPatientsError('Session expired. Please log in again.');
      } else if (status === 403) {
        setPatientsError('Access forbidden: Insufficient administrative privileges.');
      } else {
        setPatientsError(err.response?.data?.message || err.message || 'Failed to load patients list.');
      }
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  // Fetch Doctors from GET /doctor-profiles
  const fetchDoctors = useCallback(async () => {
    setLoadingDoctors(true);
    setDoctorsError(null);
    try {
      const response = await adminService.getDoctors();
      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];

      setDoctors(data);
      setDoctorsStatus(200);
    } catch (err) {
      const status = err.response?.status;
      setDoctorsStatus(status || 500);
      if (status === 401) {
        setDoctorsError('Session expired. Please log in again.');
      } else if (status === 403) {
        setDoctorsError('Access forbidden: Insufficient administrative privileges.');
      } else {
        setDoctorsError(err.response?.data?.message || err.message || 'Failed to load doctors roster.');
      }
    } finally {
      setLoadingDoctors(false);
    }
  }, []);

  // Pharmacists from GET /admin/pharmacists: the newest 10 plus the overall count (sidebar badge, dashboard card).
  // The Pharmacists page pages and searches on its own.
  const fetchPharmacists = useCallback(async () => {
    setLoadingPharmacists(true);
    setPharmacistsError(null);
    try {
      const { items, overallTotal } = await adminService.getPharmacistsPage({ page: 1, pageSize: 10 });
      setPharmacists(items);
      setPharmacistsTotal(overallTotal);
      setPharmacistsStatus(200);
    } catch (err) {
      const status = err.response?.status;
      setPharmacistsStatus(status || 500);
      setPharmacists([]);
      if (status === 404) {
        setPharmacistsError('Pharmacist records endpoint is not available on the server (HTTP 404).');
      } else if (status === 401) {
        setPharmacistsError('Session expired. Please log in again.');
      } else if (status === 403) {
        setPharmacistsError('Access forbidden: Insufficient administrative privileges.');
      } else {
        setPharmacistsError(err.response?.data?.message || err.message || 'Failed to fetch pharmacists from server.');
      }
    } finally {
      setLoadingPharmacists(false);
    }
  }, []);

  // Refetch all API data
  const refetchAll = useCallback(() => {
    fetchPatients();
    fetchDoctors();
    fetchPharmacists();
  }, [fetchPatients, fetchDoctors, fetchPharmacists]);

  // Initial load
  useEffect(() => {
    fetchPatients();
    fetchDoctors();
    fetchPharmacists();
  }, [fetchPatients, fetchDoctors, fetchPharmacists]);

  const value = {
    user,
    logout,
    activeModule,
    setActiveModule,
    pendingModule,
    setPendingModule,
    searchQuery,
    setSearchQuery,

    // Patients (newest 10) and the overall patient count
    patients,
    patientsTotal,
    loadingPatients,
    patientsError,
    patientsStatus,
    fetchPatients,
    selectedPatient,
    setSelectedPatient,
    patientToEdit,
    setPatientToEdit,

    // Doctors
    doctors,
    loadingDoctors,
    doctorsError,
    doctorsStatus,
    fetchDoctors,
    selectedDoctor,
    setSelectedDoctor,

    // Pharmacists
    pharmacists,
    pharmacistsTotal,
    loadingPharmacists,
    pharmacistsError,
    pharmacistsStatus,
    fetchPharmacists,
    selectedPharmacist,
    setSelectedPharmacist,

    // Registration modals
    isPatientModalOpen,
    setIsPatientModalOpen,
    isBookingModalOpen,
    setIsBookingModalOpen,
    bookingPatient,
    setBookingPatient,
    appointmentsVersion,
    appointmentCounts,
    setAppointmentsVersion,

    // Modules data
    appointments,
    setAppointments,
    billingRecords,
    setBillingRecords,
    pharmacyItems,
    setPharmacyItems,
    labOrders,
    setLabOrders,
    radiologyOrders,
    setRadiologyOrders,
    inventoryItems,
    setInventoryItems,
    auditLogs,
    setAuditLogs,

    // Utils
    toast,
    showToast,
    dismissToast,
    formatINR,
    logAudit,
    refetchAll,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export default AdminContext;
