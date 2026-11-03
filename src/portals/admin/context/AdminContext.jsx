import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import adminService from '../services/adminService';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel } from '../../../utils/format.jsx';

const AdminContext = createContext(undefined);

export const AdminProvider = ({ children }) => {
  const { user, logout } = useAuth();

  // Active module navigation
  const [activeModule, setActiveModule] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Primary API-driven states
  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patientsError, setPatientsError] = useState(null);
  const [patientsStatus, setPatientsStatus] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState(null);
  const [doctorsStatus, setDoctorsStatus] = useState(null);

  const [pharmacists, setPharmacists] = useState([]);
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
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedPharmacist, setSelectedPharmacist] = useState(null);

  // Registration modals (shared with the Super Admin portal)
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [isPharmacistModalOpen, setIsPharmacistModalOpen] = useState(false);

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

  // Fetch Patients from GET /admin-profile/patients
  const fetchPatients = useCallback(async () => {
    setLoadingPatients(true);
    setPatientsError(null);
    try {
      const response = await adminService.getPatients();
      // Handle response envelope: { success, data: [...] } or array
      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];
      
      setPatients(data);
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

  // Fetch Doctors from GET /admin-profile/doctors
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

  // Fetch Pharmacists from GET /admin-profile/pharmacists
  const fetchPharmacists = useCallback(async () => {
    setLoadingPharmacists(true);
    setPharmacistsError(null);
    try {
      const response = await adminService.getPharmacists();
      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];

      setPharmacists(data);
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

  // Fetch Single Patient Details: GET /admin-profile/patients/:key
  const fetchPatientDetail = useCallback(async (key) => {
    try {
      const response = await adminService.getPatientByKey(key);
      return response?.data || response;
    } catch (err) {
      console.error('Failed to fetch patient detail for key:', key, err);
      // Fallback to local item if already in list
      return (
        patients.find(
          (p) =>
            String(p.PatientId) === String(key) ||
            String(p.UserId) === String(key) ||
            p.Username === key
        ) || null
      );
    }
  }, [patients]);

  // Fetch Single Doctor Details: GET /admin-profile/doctors/:key
  const fetchDoctorDetail = useCallback(async (key) => {
    try {
      const response = await adminService.getDoctorByKey(key);
      return response?.data || response;
    } catch (err) {
      console.error('Failed to fetch doctor detail for key:', key, err);
      return (
        doctors.find(
          (d) =>
            String(d.DoctorId) === String(key) ||
            d.DoctorName === key
        ) || null
      );
    }
  }, [doctors]);

  // Fetch Single Pharmacist Details: GET /admin-profile/pharmacists/:key
  const fetchPharmacistDetail = useCallback(async (key) => {
    try {
      const response = await adminService.getPharmacistByKey(key);
      return response?.data || response;
    } catch (err) {
      console.error('Failed to fetch pharmacist detail for key:', key, err);
      return (
        pharmacists.find(
          (p) =>
            String(p.pharmacistId || p.PharmacistId || p.id) === String(key) ||
            p.name === key ||
            p.username === key
        ) || null
      );
    }
  }, [pharmacists]);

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

    // Patients
    patients,
    loadingPatients,
    patientsError,
    patientsStatus,
    fetchPatients,
    fetchPatientDetail,
    selectedPatient,
    setSelectedPatient,

    // Doctors
    doctors,
    loadingDoctors,
    doctorsError,
    doctorsStatus,
    fetchDoctors,
    fetchDoctorDetail,
    selectedDoctor,
    setSelectedDoctor,

    // Pharmacists
    pharmacists,
    loadingPharmacists,
    pharmacistsError,
    pharmacistsStatus,
    fetchPharmacists,
    fetchPharmacistDetail,
    selectedPharmacist,
    setSelectedPharmacist,

    // Registration modals
    isPatientModalOpen,
    setIsPatientModalOpen,
    isDoctorModalOpen,
    setIsDoctorModalOpen,
    isPharmacistModalOpen,
    setIsPharmacistModalOpen,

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
