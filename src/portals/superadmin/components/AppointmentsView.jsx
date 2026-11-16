import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  CalendarCheck,
  Plus,
  Clock,
  User,
  Stethoscope,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Calendar,
  CalendarClock,
  Activity,
  X,
  ChevronRight,
  ShieldAlert,
  FileText,
  RotateCcw,
  Sparkles,
  Check,
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { Pagination } from './Pagination.jsx';
import { useAuth } from '../../../features/auth/hooks/useAuth.js';
import {
  superAdminAppointmentService,
  extractApiError,
  formatDateOnly,
  formatLocalDateTime,
} from '../../../services/superAdminAppointmentService.js';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';
import {
  fetchSpecializations,
  fetchDoctorsBySpecialization,
} from '../../../services/specialityDoctorService.js';

export const AppointmentsView = () => {
  const { user: authUser } = useAuth();
  const {
    patients,
    doctors,
    setAppointments: setContextAppointments,
    showToast,
    logAudit,
    formatINR,
  } = useHMS();

  // Refs to prevent infinite loop triggers from context changes or recreating callback
  const setContextAppointmentsRef = useRef(setContextAppointments);
  setContextAppointmentsRef.current = setContextAppointments;

  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const hasLoadedOnceRef = useRef(false);
  const isFetchingRef = useRef(false);

  // Access check: Super Admin only
  const isSuperAdmin = useMemo(() => {
    const role = (authUser?.role || '').toLowerCase();
    if (role === 'super_admin' || role === 'superadmin') return true;
    try {
      const stored = sessionStorage.getItem('authUser');
      if (stored) {
        const parsed = JSON.parse(stored);
        const r = (parsed?.role || '').toLowerCase();
        if (r === 'super_admin' || r === 'superadmin') return true;
      }
    } catch {}
    return false;
  }, [authUser]);

  // Primary appointments state from API
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state (API parameters: fromDate, toDate, doctorId, patientId, status)
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('All');
  const [selectedPatientId, setSelectedPatientId] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDateError, setFilterDateError] = useState('');

  // Server-side pagination states (10 per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [paginationMeta, setPaginationMeta] = useState(null);

  // Keep latest filter values in a ref so fetchAppointments remains stable and only fetches on explicit apply/refresh
  const filtersRef = useRef({
    fromDate: '',
    toDate: '',
    selectedDoctorId: 'All',
    selectedPatientId: 'All',
    selectedStatus: 'All',
    searchQuery: '',
    page: 1,
    pageSize: 10,
  });

  const latestRequestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      latestRequestIdRef.current++;
    };
  }, []);

  useEffect(() => {
    filtersRef.current = {
      fromDate,
      toDate,
      selectedDoctorId,
      selectedPatientId,
      selectedStatus,
      searchQuery,
      page: currentPage,
      pageSize,
    };
  }, [fromDate, toDate, selectedDoctorId, selectedPatientId, selectedStatus, searchQuery, currentPage, pageSize]);

  // Modals state
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [submittingBook, setSubmittingBook] = useState(false);
  const [bookForm, setBookForm] = useState({
    doctorId: '',
    patientId: '',
    appointmentDateTime: '',
    reason: '',
  });
  const [bookFieldErrors, setBookFieldErrors] = useState({});
  const [bookGeneralError, setBookGeneralError] = useState('');
  const [manualDoctorEntry, setManualDoctorEntry] = useState(false);
  const [manualPatientEntry, setManualPatientEntry] = useState(false);

  // HMIS Speciality & Attending Doctor APIs state
  const [bookSpeciality, setBookSpeciality] = useState('');
  const [bookSpecialities, setBookSpecialities] = useState([]);
  const [isLoadingBookSpecialities, setIsLoadingBookSpecialities] = useState(false);
  const [bookSpecialitiesError, setBookSpecialitiesError] = useState(null);

  const [bookSpecialityDoctors, setBookSpecialityDoctors] = useState([]);
  const [isLoadingBookDoctors, setIsLoadingBookDoctors] = useState(false);
  const [bookDoctorsError, setBookDoctorsError] = useState(null);

  // Fetch specialities when Book Appointment modal opens
  useEffect(() => {
    if (!isBookModalOpen) return;
    let isMounted = true;
    setIsLoadingBookSpecialities(true);
    setBookSpecialitiesError(null);

    fetchSpecializations()
      .then((data) => {
        if (isMounted) {
          setBookSpecialities(data || []);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setBookSpecialitiesError(err.message || 'Failed to load specialities');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingBookSpecialities(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isBookModalOpen]);

  // Handle speciality change: clear doctor and fetch active doctors for the selected speciality
  const handleBookSpecialityChange = (newSpec) => {
    setBookSpeciality(newSpec);
    setBookForm((prev) => ({ ...prev, doctorId: '' })); // Clear previously selected doctor
    setBookSpecialityDoctors([]);
    setBookDoctorsError(null);

    if (bookFieldErrors.doctorId) {
      setBookFieldErrors((prev) => ({ ...prev, doctorId: '' }));
    }

    if (!newSpec || !newSpec.trim()) {
      setIsLoadingBookDoctors(false);
      return;
    }

    setIsLoadingBookDoctors(true);
    fetchDoctorsBySpecialization(newSpec.trim())
      .then((docs) => {
        setBookSpecialityDoctors(docs || []);
      })
      .catch((err) => {
        setBookDoctorsError(err.message || 'Failed to load doctors for selected speciality');
      })
      .finally(() => {
        setIsLoadingBookDoctors(false);
      });
  };

  // Detail Modal state (GET /superadmin/appointments/:id)
  const [detailAppointment, setDetailAppointment] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Reschedule Modal state (PATCH /superadmin/appointments/:id/reschedule)
  const [rescheduleAppointmentItem, setRescheduleAppointmentItem] = useState(null);
  const [submittingReschedule, setSubmittingReschedule] = useState(false);
  const [rescheduleForm, setRescheduleForm] = useState({ newAppointmentDateTime: '' });
  const [rescheduleFieldErrors, setRescheduleFieldErrors] = useState({});
  const [rescheduleGeneralError, setRescheduleGeneralError] = useState('');

  // Status Change Modal state (PATCH /superadmin/appointments/:id/status)
  const [statusAppointmentItem, setStatusAppointmentItem] = useState(null);
  const [submittingStatus, setSubmittingStatus] = useState(false);
  const [statusForm, setStatusForm] = useState({ status: 'Scheduled' });
  const [statusFieldErrors, setStatusFieldErrors] = useState({});
  const [statusGeneralError, setStatusGeneralError] = useState('');

  // Helper to extract strict backend DoctorId for registered doctors
  // NEVER falls back to UserId or regex digits from doc.id!
  const getDoctorDoctorId = useCallback((doctor) => {
    if (!doctor) return '';
    const raw = doctor.DoctorId ?? doctor.doctorId;
    if (raw !== undefined && raw !== null && raw !== '') {
      const num = Number(raw);
      if (Number.isFinite(num) && num > 0) return String(num);
      if (typeof raw === 'string' && raw.trim() !== '') return raw.trim();
    }
    return '';
  }, []);

  // Helper to extract numeric ID for registered patients
  const getPatientNumericId = useCallback((patient) => {
    if (!patient) return '';
    if (patient.PatientId) return String(patient.PatientId);
    if (patient.patientId) return String(patient.patientId);
    if (patient.patientCode && patient.userId) return String(patient.userId);
    if (typeof patient.id === 'number') return String(patient.id);
    const match = String(patient.id || '').match(/\d+/);
    return match ? match[0] : '';
  }, []);

  // Fetch appointments from API (GET /superadmin/appointments)
  // Completely stable callback reference to prevent any infinite loops
  const fetchAppointments = useCallback(
    async (overrideFilters) => {
      const current = filtersRef.current;
      const activeFrom = overrideFilters?.fromDate !== undefined ? overrideFilters.fromDate : current.fromDate;
      const activeTo = overrideFilters?.toDate !== undefined ? overrideFilters.toDate : current.toDate;
      const activeDoc = overrideFilters?.doctorId !== undefined ? overrideFilters.doctorId : current.selectedDoctorId;
      const activePat = overrideFilters?.patientId !== undefined ? overrideFilters.patientId : current.selectedPatientId;
      const activeStatus = overrideFilters?.status !== undefined ? overrideFilters.status : current.selectedStatus;
      const activeSearch = overrideFilters?.search !== undefined ? overrideFilters.search : current.searchQuery;
      const activePage = overrideFilters?.page !== undefined ? overrideFilters.page : current.page;
      const activePageSize = overrideFilters?.pageSize !== undefined ? overrideFilters.pageSize : current.pageSize;

      // Validate: toDate cannot be before fromDate
      if (activeFrom && activeTo && activeTo < activeFrom) {
        setFilterDateError('To Date cannot be earlier than From Date.');
        return;
      }
      setFilterDateError('');

      // Guard against concurrent duplicate requests
      if (isFetchingRef.current) {
        return;
      }
      isFetchingRef.current = true;
      const reqId = ++latestRequestIdRef.current;

      // Full loading screen only while initial request is pending
      if (!hasLoadedOnceRef.current) {
        setInitialLoading(true);
      }
      setLoading(true);
      setError(null);

      try {
        const filters = {
          page: activePage,
          pageSize: activePageSize,
        };
        if (activeSearch && String(activeSearch).trim()) filters.search = String(activeSearch).trim();
        if (activeFrom) filters.fromDate = activeFrom;
        if (activeTo) filters.toDate = activeTo;
        if (activeDoc && activeDoc !== 'All') filters.doctorId = activeDoc;
        if (activePat && activePat !== 'All') filters.patientId = activePat;
        if (activeStatus && activeStatus !== 'All' && activeStatus !== 'All Statuses') filters.status = activeStatus;

        const res = await superAdminAppointmentService.getAppointments(filters);
        if (!isMountedRef.current || reqId !== latestRequestIdRef.current) {
          return;
        }
        setAppointments(res.appointments || []);
        if (res.meta) {
          setPaginationMeta(res.meta);
        }
        hasLoadedOnceRef.current = true;

        // Keep global HMSContext synchronized for sidebar badge & dashboard counter on default listing only
        const isDefaultFetch = !activeSearch && !activeFrom && !activeTo && activeDoc === 'All' && activePat === 'All' && (activeStatus === 'All' || activeStatus === 'All Statuses') && activePage === 1;
        if (isDefaultFetch && typeof setContextAppointmentsRef.current === 'function') {
          setContextAppointmentsRef.current(res.appointments);
        }
      } catch (err) {
        if (!isMountedRef.current || reqId !== latestRequestIdRef.current) {
          return;
        }
        const parsed = extractApiError(err, 'Failed to fetch appointments from backend API.');
        setError(parsed);
        if (parsed.status !== 401 && showToastRef.current) {
          showToastRef.current('Fetch Error', parsed.message, 'error');
        }
      } finally {
        if (isMountedRef.current && reqId === latestRequestIdRef.current) {
          isFetchingRef.current = false;
          setLoading(false);
          setInitialLoading(false);
        }
      }
    },
    []
  );

  // Server-side debounced search & filter effect
  useEffect(() => {
    if (fromDate && toDate && toDate < fromDate) return;
    const timer = setTimeout(() => {
      fetchAppointments({
        page: currentPage,
        pageSize,
        search: searchQuery,
        fromDate,
        toDate,
        doctorId: selectedDoctorId,
        patientId: selectedPatientId,
        status: selectedStatus,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [currentPage, pageSize, searchQuery, fromDate, toDate, selectedDoctorId, selectedPatientId, selectedStatus, fetchAppointments]);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleDoctorChange = (val) => {
    setSelectedDoctorId(val);
    setCurrentPage(1);
  };

  const handlePatientChange = (val) => {
    setSelectedPatientId(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val) => {
    setSelectedStatus(val);
    setCurrentPage(1);
  };

  // Handle date changes with real-time validation
  const handleFromDateChange = (val) => {
    setFromDate(val);
    setCurrentPage(1);
    if (val && toDate && toDate < val) {
      setFilterDateError('To Date cannot be earlier than From Date.');
    } else {
      setFilterDateError('');
    }
  };

  const handleToDateChange = (val) => {
    setToDate(val);
    setCurrentPage(1);
    if (fromDate && val && val < fromDate) {
      setFilterDateError('To Date cannot be earlier than From Date.');
    } else {
      setFilterDateError('');
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setSelectedDoctorId('All');
    setSelectedPatientId('All');
    setSelectedStatus('All');
    setSearchQuery('');
    setFilterDateError('');
    setCurrentPage(1);
    fetchAppointments({
      fromDate: '',
      toDate: '',
      doctorId: 'All',
      patientId: 'All',
      status: 'All',
    });
  };

  // Server-side filtered and paginated appointments list
  const filteredAppointments = appointments;

  const totalRecords = paginationMeta?.total ?? appointments.length;
  const totalPages = Math.max(1, paginationMeta?.totalPages || Math.ceil(totalRecords / pageSize));

  // Summary Metrics computed from current API results
  const metrics = useMemo(() => {
    const total = appointments.length;
    const scheduled = appointments.filter((a) => {
      const s = (a.status || '').toLowerCase().trim();
      return s === 'scheduled' || s === 'booked';
    }).length;
    const inConsultation = appointments.filter((a) => {
      const s = (a.status || '').toLowerCase().trim();
      return s === 'in-consultation' || s === 'in consultation';
    }).length;
    const completed = appointments.filter((a) => (a.status || '').toLowerCase().trim() === 'completed').length;
    const cancelled = appointments.filter((a) => (a.status || '').toLowerCase().trim() === 'cancelled').length;
    return { total, scheduled, inConsultation, completed, cancelled };
  }, [appointments]);

  // Open Book Modal with clean initial state
  const handleOpenBookModal = () => {
    const defaultPat = patients[0] ? getEntityNumericId(patients[0]) : '';

    // Default time: next hour rounded
    const nextHour = new Date();
    nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);

    setBookSpeciality('');
    setBookSpecialityDoctors([]);
    setBookSpecialitiesError(null);
    setBookDoctorsError(null);
    setBookForm({
      doctorId: '',
      patientId: defaultPat || '',
      appointmentDateTime: formatLocalDateTime(nextHour),
      reason: 'Regular Consultation',
    });
    setBookFieldErrors({});
    setBookGeneralError('');
    setManualDoctorEntry(false);
    setManualPatientEntry(false);
    setIsBookModalOpen(true);
  };

  // Submit Book Appointment (POST /superadmin/appointments)
  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setBookFieldErrors({});
    setBookGeneralError('');

    // Client-side validation
    const errors = {};
    if (!bookForm.doctorId || String(bookForm.doctorId).trim() === '' || isNaN(Number(bookForm.doctorId)) || Number(bookForm.doctorId) <= 0) {
      errors.doctorId = 'Valid attending doctor with backend Doctor ID is required.';
    }
    if (!bookForm.patientId || String(bookForm.patientId).trim() === '') {
      errors.patientId = 'Patient is required.';
    }
    if (!bookForm.appointmentDateTime || String(bookForm.appointmentDateTime).trim() === '') {
      errors.appointmentDateTime = 'Appointment Date & Time is required.';
    }

    if (Object.keys(errors).length > 0) {
      setBookFieldErrors(errors);
      return;
    }

    setSubmittingBook(true);
    try {
      const payload = {
        doctorId: Number(bookForm.doctorId) || bookForm.doctorId,
        patientId: Number(bookForm.patientId) || bookForm.patientId,
        appointmentDateTime: bookForm.appointmentDateTime.trim(),
        reason: bookForm.reason?.trim() || 'Consultation',
      };

      const res = await superAdminAppointmentService.bookAppointment(payload);

      if (showToast) {
        showToast(
          'Appointment Booked',
          res.message || `OPD appointment confirmed for Patient #${payload.patientId}.`,
          'success'
        );
      }
      if (logAudit) {
        logAudit(
          'Clinical',
          'SuperAdmin Booked Appointment',
          `Booked appointment for Patient ID ${payload.patientId} with Doctor ID ${payload.doctorId} on ${payload.appointmentDateTime}. Reason: ${payload.reason}`
        );
      }

      setIsBookModalOpen(false);
      await fetchAppointments();
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to book appointment.');
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setBookFieldErrors(parsed.fieldErrors);
      }
      setBookGeneralError(parsed.message);

      if (showToast) {
        const title = parsed.status === 409 ? 'Scheduling Conflict' : parsed.status === 422 ? 'Validation Failed' : 'Booking Error';
        showToast(title, parsed.message, 'error');
      }
    } finally {
      setSubmittingBook(false);
    }
  };

  // Open Details Modal and fetch fresh data (GET /superadmin/appointments/:id)
  const handleOpenDetailModal = async (apt) => {
    setDetailAppointment(apt);
    setDetailError('');
    setLoadingDetail(true);

    try {
      const fresh = await superAdminAppointmentService.getAppointmentById(apt.id);
      if (fresh) {
        setDetailAppointment(fresh);
      }
    } catch (err) {
      const parsed = extractApiError(err, 'Could not retrieve appointment details.');
      setDetailError(parsed.message);
      if (parsed.status === 404) {
        if (showToast) {
          showToast('Appointment Not Found', 'This appointment no longer exists. Refreshing list...', 'warning');
        }
        fetchAppointments();
      }
    } finally {
      setLoadingDetail(false);
    }
  };

  // Open Reschedule Modal
  const handleOpenRescheduleModal = (apt) => {
    setRescheduleAppointmentItem(apt);
    const existingDate = apt.appointmentDateTime ? formatLocalDateTime(apt.appointmentDateTime) : '';
    setRescheduleForm({
      newAppointmentDateTime: existingDate || formatLocalDateTime(new Date()),
    });
    setRescheduleFieldErrors({});
    setRescheduleGeneralError('');
  };

  // Submit Reschedule (PATCH /superadmin/appointments/:id/reschedule)
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleAppointmentItem) return;

    setRescheduleFieldErrors({});
    setRescheduleGeneralError('');

    if (!rescheduleForm.newAppointmentDateTime || String(rescheduleForm.newAppointmentDateTime).trim() === '') {
      setRescheduleFieldErrors({ newAppointmentDateTime: 'New Appointment Date & Time is required.' });
      return;
    }

    setSubmittingReschedule(true);
    try {
      const newTime = rescheduleForm.newAppointmentDateTime.trim();
      const res = await superAdminAppointmentService.rescheduleAppointment(
        rescheduleAppointmentItem.id,
        newTime
      );

      if (showToast) {
        showToast(
          'Appointment Rescheduled',
          res.message || `Appointment #${rescheduleAppointmentItem.id} rescheduled to ${newTime}.`,
          'success'
        );
      }
      if (logAudit) {
        logAudit(
          'Clinical',
          'SuperAdmin Rescheduled Appointment',
          `Rescheduled appointment #${rescheduleAppointmentItem.id} to ${newTime}`
        );
      }

      setRescheduleAppointmentItem(null);
      if (detailAppointment && detailAppointment.id === rescheduleAppointmentItem.id) {
        setDetailAppointment((prev) => ({ ...prev, appointmentDateTime: newTime, Status: 'Scheduled', status: 'Scheduled' }));
      }
      await fetchAppointments();
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to reschedule appointment.');
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setRescheduleFieldErrors(parsed.fieldErrors);
      }
      setRescheduleGeneralError(parsed.message);

      if (parsed.status === 404) {
        setRescheduleAppointmentItem(null);
        fetchAppointments();
      }

      if (showToast) {
        const title = parsed.status === 409 ? 'Slot Conflict' : parsed.status === 422 ? 'Invalid Date/Time' : 'Reschedule Error';
        showToast(title, parsed.message, 'error');
      }
    } finally {
      setSubmittingReschedule(false);
    }
  };

  // Open Status Change Modal
  const handleOpenStatusModal = (apt) => {
    setStatusAppointmentItem(apt);
    setStatusForm({ status: apt.status || 'Scheduled' });
    setStatusFieldErrors({});
    setStatusGeneralError('');
  };

  // Submit Status Change (PATCH /superadmin/appointments/:id/status)
  const handleStatusSubmit = async (e, directStatus) => {
    if (e && e.preventDefault) e.preventDefault();
    const targetApt = statusAppointmentItem;
    if (!targetApt) return;

    const newStatus = directStatus || statusForm.status;
    if (!newStatus) {
      setStatusFieldErrors({ status: 'Status is required.' });
      return;
    }

    setSubmittingStatus(true);
    setStatusFieldErrors({});
    setStatusGeneralError('');

    try {
      const res = await superAdminAppointmentService.updateAppointmentStatus(targetApt.id, newStatus);

      if (showToast) {
        showToast(
          'Status Updated',
          res.message || `Appointment #${targetApt.id} status changed to ${newStatus}.`,
          'success'
        );
      }
      if (logAudit) {
        logAudit(
          'Clinical',
          'SuperAdmin Updated Appointment Status',
          `Changed status of appointment #${targetApt.id} to ${newStatus}`
        );
      }

      setStatusAppointmentItem(null);
      if (detailAppointment && detailAppointment.id === targetApt.id) {
        setDetailAppointment((prev) => ({ ...prev, status: newStatus, Status: newStatus }));
      }
      await fetchAppointments();
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to update appointment status.');
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setStatusFieldErrors(parsed.fieldErrors);
      }
      setStatusGeneralError(parsed.message);

      if (parsed.status === 404) {
        setStatusAppointmentItem(null);
        fetchAppointments();
      }

      if (showToast) {
        const title = parsed.status === 409 ? 'Invalid Transition' : 'Status Update Failed';
        showToast(title, parsed.message, 'error');
      }
    } finally {
      setSubmittingStatus(false);
    }
  };

  // Quick Status change inline button handler
  const handleQuickStatusChange = async (apt, newStatus) => {
    try {
      const res = await superAdminAppointmentService.updateAppointmentStatus(apt.id, newStatus);
      if (showToast) {
        showToast('Status Updated', res.message || `Token #${apt.tokenNumber || apt.id} marked as ${newStatus}.`, 'success');
      }
      if (logAudit) {
        logAudit('Clinical', 'Quick Status Action', `Updated token #${apt.tokenNumber || apt.id} to ${newStatus}`);
      }
      await fetchAppointments();
    } catch (err) {
      const parsed = extractApiError(err, `Failed to update status to ${newStatus}.`);
      if (showToast) {
        showToast('Action Failed', parsed.message, 'error');
      }
      if (parsed.status === 404) {
        fetchAppointments();
      }
    }
  };

  // Helper: Status badge style
  const getStatusBadge = (st) => {
    const s = (st || '').toLowerCase().trim();
    if (s === 'in-consultation' || s === 'in consultation') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          In Consultation
        </span>
      );
    }
    if (s === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Completed
        </span>
      );
    }
    if (s === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
          <XCircle className="w-3 h-3 text-rose-600" />
          Cancelled
        </span>
      );
    }
    if (s === 'booked') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
          <Calendar className="w-3 h-3 text-blue-600" />
          Booked
        </span>
      );
    }
    if (s === 'noshow' || s === 'no-show' || s === 'no show') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
          <AlertCircle className="w-3 h-3 text-slate-500" />
          NoShow
        </span>
      );
    }
    if (s === 'rescheduled') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
          <Clock className="w-3 h-3 text-purple-600" />
          Rescheduled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
        <Clock className="w-3 h-3 text-teal-600" />
        {st || 'Scheduled'}
      </span>
    );
  };

  // Helper: Format display date-time
  const formatDisplayDateTime = (dtStr) => {
    if (!dtStr) return { date: '—', time: '—' };
    try {
      const d = new Date(dtStr);
      if (isNaN(d.getTime())) {
        return { date: String(dtStr).slice(0, 10), time: String(dtStr).slice(11) || '—' };
      }
      const datePart = d.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      const timePart = d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      return { date: datePart, time: timePart };
    } catch {
      return { date: String(dtStr), time: '' };
    }
  };

  // If unauthorized user somehow accessed:
  if (!isSuperAdmin) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-rose-200 shadow-sm text-center max-w-lg mx-auto my-12 space-y-4">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Super Admin authorization is required to access the Lunar Hospital appointment management system and APIs.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 break-words">OPD & Specialist Consultation Tokens</h1>
            <span className="text-[11px] sm:text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 shrink-0">
              {totalRecords} Consultations · Lunar Hospitals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time outpatient clinic tokens, physician room assignments, and consultation queue workflow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto w-full sm:w-auto">
          <button
            onClick={() => fetchAppointments()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors shadow-2xs disabled:opacity-50 flex-1 sm:flex-none cursor-pointer"
            title="Refresh from API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-600' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenBookModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm cursor-pointer flex-1 sm:flex-none"
          >
            <Plus className="w-4 h-4" />
            <span>Book OPD Token</span>
          </button>
        </div>
      </div>

      {/* 2. Metrics KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Consultations</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{metrics.total}</div>
        </div>
        <div className="p-3.5 bg-white rounded-xl border border-teal-100 shadow-2xs bg-gradient-to-br from-teal-50/40 to-white">
          <div className="text-[11px] font-semibold text-teal-700 uppercase tracking-wider">Scheduled</div>
          <div className="text-2xl font-black text-teal-700 mt-1">{metrics.scheduled}</div>
        </div>
        <div className="p-3.5 bg-white rounded-xl border border-amber-100 shadow-2xs bg-gradient-to-br from-amber-50/40 to-white">
          <div className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">In Consultation</div>
          <div className="text-2xl font-black text-amber-700 mt-1">{metrics.inConsultation}</div>
        </div>
        <div className="p-3.5 bg-white rounded-xl border border-emerald-100 shadow-2xs bg-gradient-to-br from-emerald-50/40 to-white">
          <div className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Completed</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{metrics.completed}</div>
        </div>
        <div className="p-3.5 bg-white rounded-xl border border-rose-100 shadow-2xs bg-gradient-to-br from-rose-50/40 to-white">
          <div className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Cancelled</div>
          <div className="text-2xl font-black text-rose-700 mt-1">{metrics.cancelled}</div>
        </div>
      </div>

      {/* 3. API Filter Controls Bar */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-bold text-slate-800">Filter Appointments</span>
            <span className="text-[11px] text-slate-400 font-mono">GET /superadmin/appointments</span>
          </div>

          {(fromDate || toDate || selectedDoctorId !== 'All' || selectedPatientId !== 'All' || (selectedStatus !== 'All' && selectedStatus !== 'All Statuses') || searchQuery) && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* From Date */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              From Date <span className="text-slate-400 font-normal">(YYYY-MM-DD)</span>
            </label>
            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => handleFromDateChange(e.target.value)}
              className={`w-full p-2 bg-slate-50 border rounded-lg font-mono text-xs focus:bg-white focus:outline-teal-600 ${
                filterDateError ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
              }`}
            />
          </div>

          {/* To Date */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              To Date <span className="text-slate-400 font-normal">(YYYY-MM-DD)</span>
            </label>
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => handleToDateChange(e.target.value)}
              className={`w-full p-2 bg-slate-50 border rounded-lg font-mono text-xs focus:bg-white focus:outline-teal-600 ${
                filterDateError ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
              }`}
            />
          </div>

          {/* Attending Doctor */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Attending Doctor</label>
            <select
              value={selectedDoctorId}
              onChange={(e) => handleDoctorChange(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-teal-600"
            >
              <option value="All">All Doctors</option>
              {doctors.map((d) => {
                const docId = getDoctorDoctorId(d);
                return (
                  <option key={d.id} value={docId || `disabled-${d.id}`} disabled={!docId}>
                    {d.name} {docId ? `(Doc ID #${docId})` : '(No Profile)'} · {d.specialty}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Patient */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Patient</label>
            <select
              value={selectedPatientId}
              onChange={(e) => handlePatientChange(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-teal-600"
            >
              <option value="All">All Patients</option>
              {patients.map((p) => {
                const patId = getPatientNumericId(p);
                return (
                  <option key={p.id} value={patId}>
                    {p.name} (ID: {patId}) · {p.mrn}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-teal-600"
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Booked">Booked</option>
              <option value="In Consultation">In Consultation</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="NoShow">NoShow</option>
              <option value="Rescheduled">Rescheduled</option>
            </select>
          </div>
        </div>

        {/* Date Validation Alert if toDate < fromDate */}
        {filterDateError && (
          <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{filterDateError}</span>
          </div>
        )}

        {/* Search & Apply Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by patient, doctor, token #, reason..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-teal-600"
            />
          </div>

          <button
            onClick={() => fetchAppointments()}
            disabled={loading || Boolean(filterDateError)}
            className="w-full sm:w-auto px-4 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-2xs disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Apply Filters</span>
          </button>
        </div>
      </div>

      {/* 4. Global Error State Banner */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start justify-between gap-3 text-rose-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold">
                {error.status ? `Error ${error.status}: ` : 'Backend Connection Issue: '}
                {error.status === 401
                  ? 'Session Expired'
                  : error.status === 403
                  ? 'Super Admin Privileges Required'
                  : error.status === 404
                  ? 'Endpoint Not Found'
                  : 'Failed to retrieve appointments'}
              </div>
              <p className="text-xs text-rose-700 mt-0.5">{error.message}</p>
            </div>
          </div>
          <button
            onClick={() => fetchAppointments()}
            className="px-3 py-1 text-xs font-bold text-rose-700 bg-white border border-rose-300 rounded-lg hover:bg-rose-100 transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* 5. Appointments Table / Empty / Loading State */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {initialLoading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
            <div className="text-sm font-semibold text-slate-700">Loading appointments...</div>
            <p className="text-xs text-slate-400">Fetching live tokens from Lunar Super Admin API</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">No Appointments Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                There are no consultation tokens matching the current filter criteria or date range.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={handleResetFilters}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Clear Filters
              </button>
              <button
                onClick={handleOpenBookModal}
                className="px-3 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-2xs"
              >
                Book OPD Token
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto relative min-w-0">
            {loading && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-teal-600 animate-pulse z-10" />
            )}
            <table className={`w-full min-w-[850px] text-left border-collapse transition-opacity ${loading ? 'opacity-75' : 'opacity-100'}`}>
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-[25%]">Patient</th>
                  <th className="py-3.5 px-4 w-[25%]">Attending Doctor</th>
                  <th className="py-3.5 px-3 w-[14%]">Date & Time</th>
                  <th className="py-3.5 px-3 w-[15%]">Reason</th>
                  <th className="py-3.5 px-3 w-[10%]">Status</th>
                  <th className="py-3.5 px-4 text-right w-[11%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAppointments.map((apt) => {
                  const { date, time } = formatDisplayDateTime(apt.appointmentDateTime);
                  const isScheduled = (apt.status || '').toLowerCase() === 'scheduled';
                  const isBooked = (apt.status || '').toLowerCase() === 'booked';
                  const isInConsultation =
                    (apt.status || '').toLowerCase() === 'in-consultation' ||
                    (apt.status || '').toLowerCase() === 'in consultation';
                  const isCompleted = (apt.status || '').toLowerCase() === 'completed';
                  const isCancelled = (apt.status || '').toLowerCase() === 'cancelled';

                  return (
                    <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Patient Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/70">
                            <User className="w-3.5 h-3.5 text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 truncate">
                                {formatPersonName(apt.patientName)}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md border bg-emerald-50 text-emerald-800 border-emerald-200 shrink-0">
                                Patient
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Doctor Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 border border-teal-200/70">
                            <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-slate-800 truncate">
                                {formatDoctorDisplayName(apt.doctorName)}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md border bg-teal-50 text-teal-800 border-teal-200 shrink-0">
                                Doctor
                              </span>
                            </div>
                            {apt.department && (
                              <div className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                                {apt.department}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-3.5 px-3">
                        <div className="font-mono text-slate-800 font-medium">{date}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{time}</div>
                      </td>

                      {/* Reason */}
                      <td className="py-3.5 px-3 max-w-[160px]">
                        <span className="text-[11px] text-slate-700 truncate block" title={apt.reason || 'None specified'}>
                          {apt.reason || '—'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {getStatusBadge(apt.status)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Detail button */}
                          <button
                            onClick={() => handleOpenDetailModal(apt)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                            title="View appointment details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Reschedule button */}
                          {!isCompleted && !isCancelled && (
                            <button
                              onClick={() => handleOpenRescheduleModal(apt)}
                              className="p-1.5 text-teal-700 hover:text-teal-900 hover:bg-teal-50 rounded-md transition-colors"
                              title="Reschedule appointment"
                            >
                              <CalendarClock className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Quick Status: Call Token */}
                          {(isScheduled || isBooked) && (
                            <button
                              onClick={() => handleQuickStatusChange(apt, 'In Consultation')}
                              className="px-2 py-1 text-[11px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-md transition-colors"
                            >
                              Call Token
                            </button>
                          )}

                          {/* Quick Status: Complete */}
                          {isInConsultation && (
                            <button
                              onClick={() => handleQuickStatusChange(apt, 'Completed')}
                              className="px-2 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                            >
                              Complete
                            </button>
                          )}

                          {/* Change Status Modal trigger */}
                          <button
                            onClick={() => handleOpenStatusModal(apt)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                            title="Update status"
                          >
                            <Activity className="w-3.5 h-3.5" />
                          </button>

                          {/* Quick Status: Cancel */}
                          {!isCompleted && !isCancelled && (
                            <button
                              onClick={() => handleQuickStatusChange(apt, 'Cancelled')}
                              className="px-2 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Server-side Pagination Controls */}
          <Pagination
            currentPage={currentPage}
            totalRecords={totalRecords}
            pageSize={pageSize}
            onPageChange={(newPage) => {
              setCurrentPage(newPage);
            }}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            recordLabel="appointments"
            className="border-t border-slate-200"
          />
        </>
      )}
      </div>

      {/* =========================================================================
          MODAL 1: Book OPD Token (POST /superadmin/appointments)
      ========================================================================= */}
      {isBookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-lg flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
            <div className="flex items-center justify-between border-b pb-3 shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Book Outpatient Token · Lunar Hospitals</h3>
                <span className="text-[10px] text-slate-500 font-mono">POST /superadmin/appointments</span>
              </div>
              <button
                onClick={() => setIsBookModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookGeneralError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2 mt-3 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bookGeneralError}</span>
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="space-y-3.5 text-xs overflow-y-auto flex-1 min-h-0 pt-3">
              {/* Speciality Selection (HMIS Speciality API) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">
                    Department / Speciality <span className="text-rose-500">*</span>
                  </label>
                  {isLoadingBookSpecialities && (
                    <span className="text-[10px] text-teal-600 flex items-center gap-1 font-medium">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Loading...
                    </span>
                  )}
                </div>
                <select
                  value={bookSpeciality}
                  disabled={isLoadingBookSpecialities}
                  onChange={(e) => handleBookSpecialityChange(e.target.value)}
                  className={`w-full p-2 bg-slate-50 border rounded-lg cursor-pointer ${
                    bookSpecialitiesError ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  } ${isLoadingBookSpecialities ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  {isLoadingBookSpecialities ? (
                    <option value="">Loading specialities from server...</option>
                  ) : bookSpecialitiesError ? (
                    <option value="">Error loading specialities</option>
                  ) : bookSpecialities.length === 0 ? (
                    <option value="">No specialities available</option>
                  ) : (
                    <>
                      <option value="">-- Choose Department / Speciality --</option>
                      {bookSpecialities.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {bookSpecialitiesError && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{bookSpecialitiesError}</span>
                  </p>
                )}
              </div>

              {/* Doctor Selection (HMIS Attending Doctor API) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">
                    Attending Doctor <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {isLoadingBookDoctors && (
                      <span className="text-[10px] text-teal-600 flex items-center gap-1 font-medium">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Fetching...
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setManualDoctorEntry(!manualDoctorEntry)}
                      className="text-[11px] text-teal-600 hover:underline cursor-pointer"
                    >
                      {manualDoctorEntry ? 'Select from doctors list' : 'Enter Doctor ID manually'}
                    </button>
                  </div>
                </div>

                {manualDoctorEntry ? (
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter Doctor ID (e.g. 5)"
                    value={bookForm.doctorId}
                    onChange={(e) => setBookForm({ ...bookForm, doctorId: e.target.value })}
                    className={`w-full p-2 bg-slate-50 border rounded-lg font-mono ${
                      bookFieldErrors.doctorId ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  />
                ) : (
                  <select
                    value={bookForm.doctorId}
                    disabled={!bookSpeciality || isLoadingBookDoctors || isLoadingBookSpecialities}
                    onChange={(e) => setBookForm({ ...bookForm, doctorId: e.target.value })}
                    className={`w-full p-2 bg-slate-50 border rounded-lg ${
                      bookFieldErrors.doctorId || bookDoctorsError ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    } ${
                      !bookSpeciality || isLoadingBookDoctors || isLoadingBookSpecialities
                        ? 'opacity-60 cursor-not-allowed'
                        : 'cursor-pointer'
                    }`}
                  >
                    {!bookSpeciality ? (
                      <option value="">-- Choose Speciality first --</option>
                    ) : isLoadingBookDoctors ? (
                      <option value="">Loading doctors for {bookSpeciality}...</option>
                    ) : bookDoctorsError ? (
                      <option value="">Error loading doctors</option>
                    ) : bookSpecialityDoctors.length === 0 ? (
                      <option value="">No active doctors available in this speciality</option>
                    ) : (
                      <>
                        <option value="">-- Choose Attending Doctor --</option>
                        {bookSpecialityDoctors.map((d) => (
                          <option key={d.DoctorId} value={d.DoctorId}>
                            {d.DoctorName} (Doctor ID #{d.DoctorId})
                            {d.ConsultationFee ? ` — ₹${d.ConsultationFee}` : ''}
                            {d.ShiftTime ? ` · ${d.ShiftTime}` : ''}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
                )}
                {bookDoctorsError && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{bookDoctorsError}</span>
                  </p>
                )}
                {!isLoadingBookDoctors && bookSpeciality && bookSpecialityDoctors.length === 0 && !bookDoctorsError && (
                  <p className="text-[11px] text-amber-600 mt-1">
                    No active doctors returned for {bookSpeciality}.
                  </p>
                )}
                {bookFieldErrors.doctorId && !bookDoctorsError && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{bookFieldErrors.doctorId}</p>
                )}
              </div>

              {/* Patient Selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">
                    Registered Patient <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setManualPatientEntry(!manualPatientEntry)}
                    className="text-[11px] text-teal-600 hover:underline cursor-pointer"
                  >
                    {manualPatientEntry ? 'Select from patients list' : 'Enter Patient ID manually'}
                  </button>
                </div>

                {manualPatientEntry ? (
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter Patient ID (e.g. 2)"
                    value={bookForm.patientId}
                    onChange={(e) => setBookForm({ ...bookForm, patientId: e.target.value })}
                    className={`w-full p-2 bg-slate-50 border rounded-lg font-mono ${
                      bookFieldErrors.patientId ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  />
                ) : (
                  <select
                    value={bookForm.patientId}
                    onChange={(e) => setBookForm({ ...bookForm, patientId: e.target.value })}
                    className={`w-full p-2 bg-slate-50 border rounded-lg cursor-pointer ${
                      bookFieldErrors.patientId ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  >
                    <option value="">-- Choose Registered Patient --</option>
                    {patients.map((p) => {
                      const patId = getPatientNumericId(p);
                      return (
                        <option key={p.id} value={patId}>
                          {p.name} (Patient ID #{patId}) · {p.mrn} · {p.phone}
                        </option>
                      );
                    })}
                  </select>
                )}
                {bookFieldErrors.patientId && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{bookFieldErrors.patientId}</p>
                )}
              </div>

              {/* Appointment Date and Time (YYYY-MM-DDTHH:mm) */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Appointment Date & Time <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal font-mono">(YYYY-MM-DDTHH:mm)</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={bookForm.appointmentDateTime}
                  onChange={(e) => setBookForm({ ...bookForm, appointmentDateTime: e.target.value })}
                  className={`w-full p-2 bg-slate-50 border rounded-lg font-mono ${
                    bookFieldErrors.appointmentDateTime ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
                {bookFieldErrors.appointmentDateTime && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{bookFieldErrors.appointmentDateTime}</p>
                )}
              </div>

              {/* Reason */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Reason for Visit / Chief Complaint
                </label>
                <input
                  type="text"
                  placeholder="e.g. Follow-up, Routine Checkup, Chest Pain Consultation"
                  value={bookForm.reason}
                  onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })}
                  className={`w-full p-2 bg-slate-50 border rounded-lg ${
                    bookFieldErrors.reason ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
                {bookFieldErrors.reason && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{bookFieldErrors.reason}</p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 border-t shrink-0">
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  disabled={submittingBook}
                  className="px-3.5 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    !bookForm.doctorId ||
                    !bookForm.patientId ||
                    !bookForm.appointmentDateTime ||
                    submittingBook
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submittingBook ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Confirming...</span>
                    </>
                  ) : (
                    <span>Confirm OPD Token</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: Appointment Details (GET /superadmin/appointments/:id)
      ========================================================================= */}
      {detailAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-lg flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
            <div className="flex items-center justify-between border-b pb-3 shrink-0">
              <div className="min-w-0 pr-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    Consultation Token #{detailAppointment.tokenNumber || detailAppointment.id}
                  </h3>
                  {getStatusBadge(detailAppointment.status)}
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  GET /superadmin/appointments/{detailAppointment.id}
                </span>
              </div>
              <button
                onClick={() => setDetailAppointment(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="p-8 text-center space-y-2">
                <RefreshCw className="w-6 h-6 text-teal-600 animate-spin mx-auto" />
                <div className="text-xs text-slate-600 font-medium">Fetching details from API...</div>
              </div>
            ) : detailError ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 mt-3">
                {detailError}
              </div>
            ) : (
              <div className="space-y-3.5 text-xs overflow-y-auto flex-1 min-h-0 pt-3">
                {/* Core Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Appointment ID</span>
                    <div className="font-mono font-bold text-slate-800 mt-0.5">{detailAppointment.id}</div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Status</span>
                    <div className="mt-0.5 font-semibold text-slate-800">{detailAppointment.status}</div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Patient ID & Name</span>
                    <div className="font-semibold text-slate-900 mt-0.5">{formatPersonName(detailAppointment.patientName)}</div>
                    <div className="text-[10px] font-mono text-slate-500">ID: {detailAppointment.patientId}</div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Doctor ID & Name</span>
                    <div className="font-semibold text-slate-900 mt-0.5">{formatDoctorDisplayName(detailAppointment.doctorName)}</div>
                    <div className="text-[10px] font-mono text-slate-500">
                      ID: {detailAppointment.doctorId} · {detailAppointment.department}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Scheduled Date & Time</span>
                    <div className="font-mono text-sm font-bold text-teal-700 mt-0.5">
                      {formatDisplayDateTime(detailAppointment.appointmentDateTime).date} at{' '}
                      {formatDisplayDateTime(detailAppointment.appointmentDateTime).time}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 break-all">
                      Raw ISO: {detailAppointment.appointmentDateTime}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Consultation Reason</span>
                    <div className="font-medium text-slate-800 mt-0.5">{detailAppointment.reason || 'None specified'}</div>
                  </div>
                </div>

                {/* Additional timestamps if returned */}
                {(detailAppointment.createdAt || detailAppointment.CreatedAt) && (
                  <div className="text-[11px] text-slate-400 font-mono">
                    Created at: {String(detailAppointment.createdAt || detailAppointment.CreatedAt)}
                  </div>
                )}

                {/* Action buttons inside detail */}
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-3 border-t shrink-0">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = detailAppointment;
                        setDetailAppointment(null);
                        handleOpenRescheduleModal(target);
                      }}
                      className="flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Reschedule</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const target = detailAppointment;
                        setDetailAppointment(null);
                        handleOpenStatusModal(target);
                      }}
                      className="flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Change Status</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDetailAppointment(null)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: Reschedule Appointment (PATCH /superadmin/appointments/:id/reschedule)
      ========================================================================= */}
      {rescheduleAppointmentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-md flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
            <div className="flex items-center justify-between border-b pb-3 shrink-0">
              <div className="min-w-0 pr-2">
                <h3 className="text-sm font-bold text-slate-900 truncate">Reschedule Consultation Token</h3>
                <span className="text-[10px] text-slate-500 font-mono">
                  PATCH /superadmin/appointments/{rescheduleAppointmentItem.id}/reschedule
                </span>
              </div>
              <button
                onClick={() => setRescheduleAppointmentItem(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {rescheduleGeneralError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2 mt-3 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{rescheduleGeneralError}</span>
              </div>
            )}

            {/* Current summary */}
            <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 border border-slate-100 mt-3 shrink-0">
              <div className="text-slate-500">
                Patient: <span className="font-semibold text-slate-800">{formatPersonName(rescheduleAppointmentItem.patientName)}</span>
              </div>
              <div className="text-slate-500">
                Doctor: <span className="font-semibold text-slate-800">{formatDoctorDisplayName(rescheduleAppointmentItem.doctorName)}</span>
              </div>
              <div className="text-slate-500">
                Current Time:{' '}
                <span className="font-mono text-slate-800">
                  {formatDisplayDateTime(rescheduleAppointmentItem.appointmentDateTime).date} at{' '}
                  {formatDisplayDateTime(rescheduleAppointmentItem.appointmentDateTime).time}
                </span>
              </div>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="space-y-3.5 text-xs overflow-y-auto flex-1 min-h-0 pt-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  New Appointment Date & Time <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal font-mono">(YYYY-MM-DDTHH:mm)</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={rescheduleForm.newAppointmentDateTime}
                  onChange={(e) => setRescheduleForm({ newAppointmentDateTime: e.target.value })}
                  className={`w-full p-2 bg-slate-50 border rounded-lg font-mono ${
                    rescheduleFieldErrors.newAppointmentDateTime
                      ? 'border-rose-400 bg-rose-50/20'
                      : 'border-slate-200'
                  }`}
                />
                {rescheduleFieldErrors.newAppointmentDateTime && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {rescheduleFieldErrors.newAppointmentDateTime}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 border-t shrink-0">
                <button
                  type="button"
                  onClick={() => setRescheduleAppointmentItem(null)}
                  disabled={submittingReschedule}
                  className="px-3.5 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReschedule}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {submittingReschedule ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Rescheduling...</span>
                    </>
                  ) : (
                    <span>Confirm Reschedule</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: Update Appointment Status (PATCH /superadmin/appointments/:id/status)
      ========================================================================= */}
      {statusAppointmentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-md flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
            <div className="flex items-center justify-between border-b pb-3 shrink-0">
              <div className="min-w-0 pr-2">
                <h3 className="text-sm font-bold text-slate-900 truncate">Update Appointment Status</h3>
                <span className="text-[10px] text-slate-500 font-mono">
                  PATCH /superadmin/appointments/{statusAppointmentItem.id}/status
                </span>
              </div>
              <button
                onClick={() => setStatusAppointmentItem(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {statusGeneralError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2 mt-3 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{statusGeneralError}</span>
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 border border-slate-100 mt-3 shrink-0">
              <div className="text-slate-500">
                Token: <span className="font-bold text-slate-900">#{statusAppointmentItem.tokenNumber || statusAppointmentItem.id}</span>
              </div>
              <div className="text-slate-500">
                Patient: <span className="font-semibold text-slate-800">{formatPersonName(statusAppointmentItem.patientName)}</span>
              </div>
              <div className="text-slate-500">
                Current Status: <span className="font-semibold text-teal-700">{statusAppointmentItem.status}</span>
              </div>
            </div>

            <form onSubmit={handleStatusSubmit} className="space-y-3.5 text-xs overflow-y-auto flex-1 min-h-0 pt-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Select New Status <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {['Scheduled', 'Booked', 'In Consultation', 'Completed', 'Cancelled', 'NoShow', 'Rescheduled'].map((st) => {
                    const isSelected =
                      statusForm.status === st ||
                      (st === 'In Consultation' && statusForm.status === 'In-Consultation');
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusForm({ status: st })}
                        className={`p-2.5 rounded-lg border text-left font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-600/20'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{st}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-teal-600" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {statusFieldErrors.status && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{statusFieldErrors.status}</p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 border-t shrink-0">
                <button
                  type="button"
                  onClick={() => setStatusAppointmentItem(null)}
                  disabled={submittingStatus}
                  className="px-3.5 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {submittingStatus ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Update Status</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsView;
