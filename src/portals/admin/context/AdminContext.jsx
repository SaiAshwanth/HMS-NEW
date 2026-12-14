import { registerModule, useReduxField } from '../../../redux/moduleState.js';
import React, { createContext, useContext, useEffect, useCallback } from 'react';
import {
  STATIC_LAB_ORDERS,
  STATIC_RADIOLOGY_ORDERS,
  STATIC_PHARMACY_ITEMS,
  STATIC_BILLING_RECORDS,
  STATIC_INVENTORY_ITEMS,
  STATIC_EMERGENCY_CASES,
  STATIC_OPERATION_THEATRE,
  STATIC_BLOOD_BANK,
  STATIC_INSURANCE_CLAIMS,
  STATIC_HR_EMPLOYEES,
  STATIC_AMBULANCE_TRIPS,
  STATIC_ASSETS,
  STATIC_HELPDESK_TICKETS,
  STATIC_HOUSEKEEPING,
  STATIC_DOCUMENTS,
} from '../data/adminStaticData.js';
import adminService from '../services/adminService';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel } from '../../../utils/format.jsx';

const AdminContext = createContext(undefined);

// Initial values are evaluated outside reducers; Redux owns the shared state.
registerModule('admin', () => ({
  activeModule: 'dashboard',
  searchQuery: '',
  patients: [],
  patientsTotal: 0,
  loadingPatients: true,
  patientsError: null,
  patientsStatus: null,
  doctors: [],
  loadingDoctors: true,
  doctorsError: null,
  doctorsStatus: null,
  pharmacists: [],
  pharmacistsTotal: 0,
  loadingPharmacists: true,
  pharmacistsError: null,
  pharmacistsStatus: null,
  appointments: [],
  // Static dummy data until backend APIs exist (data/adminStaticData.js)
  billingRecords: STATIC_BILLING_RECORDS,
  pharmacyItems: STATIC_PHARMACY_ITEMS,
  labOrders: STATIC_LAB_ORDERS,
  radiologyOrders: STATIC_RADIOLOGY_ORDERS,
  inventoryItems: STATIC_INVENTORY_ITEMS,
  auditLogs: [],
  selectedPatient: null,
  patientToEdit: null,
  selectedDoctor: null,
  selectedPharmacist: null,
  isPatientModalOpen: false,
  isBookingModalOpen: false,
  bookingPatient: null,
  appointmentsVersion: 0,
  appointmentCounts: { total: 0, active: 0, upcoming: 0, inConsultation: 0, completed: 0, cancelled: 0 },
  toast: null,
}));

export const AdminProvider = ({ children }) => {
  const { user, logout } = useAuth();

  // Active module navigation
  const [activeModule, setActiveModule] = useReduxField('admin', 'activeModule');
  const [searchQuery, setSearchQuery] = useReduxField('admin', 'searchQuery');

  // Primary API-driven states
  const [patients, setPatients] = useReduxField('admin', 'patients');
  const [patientsTotal, setPatientsTotal] = useReduxField('admin', 'patientsTotal');
  const [loadingPatients, setLoadingPatients] = useReduxField('admin', 'loadingPatients');
  const [patientsError, setPatientsError] = useReduxField('admin', 'patientsError');
  const [patientsStatus, setPatientsStatus] = useReduxField('admin', 'patientsStatus');

  const [doctors, setDoctors] = useReduxField('admin', 'doctors');
  const [loadingDoctors, setLoadingDoctors] = useReduxField('admin', 'loadingDoctors');
  const [doctorsError, setDoctorsError] = useReduxField('admin', 'doctorsError');
  const [doctorsStatus, setDoctorsStatus] = useReduxField('admin', 'doctorsStatus');

  const [pharmacists, setPharmacists] = useReduxField('admin', 'pharmacists');
  const [pharmacistsTotal, setPharmacistsTotal] = useReduxField('admin', 'pharmacistsTotal');
  const [loadingPharmacists, setLoadingPharmacists] = useReduxField('admin', 'loadingPharmacists');
  const [pharmacistsError, setPharmacistsError] = useReduxField('admin', 'pharmacistsError');
  const [pharmacistsStatus, setPharmacistsStatus] = useReduxField('admin', 'pharmacistsStatus');

  // Management modules states. Billing / Pharmacy / Lab / Radiology /
  // Inventory have no backend API yet, so registerModule seeds them with
  // static dummy data (data/adminStaticData.js) — replaced when APIs arrive.
  const [appointments, setAppointments] = useReduxField('admin', 'appointments');
  const [billingRecords, setBillingRecords] = useReduxField('admin', 'billingRecords');
  const [pharmacyItems, setPharmacyItems] = useReduxField('admin', 'pharmacyItems');
  const [labOrders, setLabOrders] = useReduxField('admin', 'labOrders');
  const [radiologyOrders, setRadiologyOrders] = useReduxField('admin', 'radiologyOrders');
  const [inventoryItems, setInventoryItems] = useReduxField('admin', 'inventoryItems');
  const [auditLogs, setAuditLogs] = useReduxField('admin', 'auditLogs');

  // Selected item detail modals
  const [selectedPatient, setSelectedPatient] = useReduxField('admin', 'selectedPatient');
  const [patientToEdit, setPatientToEdit] = useReduxField('admin', 'patientToEdit');
  const [selectedDoctor, setSelectedDoctor] = useReduxField('admin', 'selectedDoctor');
  const [selectedPharmacist, setSelectedPharmacist] = useReduxField('admin', 'selectedPharmacist');

  // Patient registration modal (shared with the Super Admin portal)
  const [isPatientModalOpen, setIsPatientModalOpen] = useReduxField('admin', 'isPatientModalOpen');

  // Book Appointment modal; appointmentsVersion bumps after each booking so the Appointments list reloads
  const [isBookingModalOpen, setIsBookingModalOpen] = useReduxField('admin', 'isBookingModalOpen');
  const [bookingPatient, setBookingPatient] = useReduxField('admin', 'bookingPatient'); // set when booking from a Patient Management row
  const [appointmentsVersion, setAppointmentsVersion] = useReduxField('admin', 'appointmentsVersion');

  // Appointment counts for the sidebar badge and dashboard card, from GET /admin/appointments
  // (tiny pages, reading meta totals); reload after each booking.
  // ponytail: 7 calls, swap for a summary/counts API when the backend adds one.
  const [appointmentCounts, setAppointmentCounts] = useReduxField('admin', 'appointmentCounts');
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
  const [toast, setToast] = useReduxField('admin', 'toast');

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
