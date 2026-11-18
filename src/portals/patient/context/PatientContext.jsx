import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { patientService, formatAppointmentDateTime, normalizeDoctor } from '../services/patientService';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';
import axiosInstance from '../../../axios/axios.js';
// import axiosInstance, { clearInFlightRequests } from '../../../axios/axios';

const PatientContext = createContext();

const initialDoctors = [
  {
    id: 29,
    name: 'Dr. Prince A',
    specialty: 'Cardiology',
    title: 'Senior Interventional Cardiologist',
    qualification: 'MBBS, MD (Cardiology)',
    experience: '12 years',
    rating: 4.9,
    reviews: 142,
    fee: '$100',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timeSlots: ['10:00 AM', '10:15 AM', '11:00 AM', '02:00 PM', '04:30 PM'],
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    location: 'Building A - Room 304'
  },
  {
    id: 26,
    name: 'Dr. John Smith',
    specialty: 'Cardiology',
    title: 'Chief Cardiac Consultant',
    qualification: 'MBBS, DM (Cardiology)',
    experience: '15 years',
    rating: 4.95,
    reviews: 210,
    fee: '$100',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timeSlots: ['09:00 AM', '10:00 AM', '02:00 PM', '04:00 PM'],
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
    location: 'Building A - Room 201'
  },
  {
    id: 28,
    name: 'Dr. Asha Rao',
    specialty: 'Orthopedics',
    title: 'Senior Orthopedic Surgeon',
    qualification: 'MBBS, MS (Ortho)',
    experience: '10 years',
    rating: 4.88,
    reviews: 168,
    fee: '$50',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    timeSlots: ['09:00 AM', '10:15 AM', '11:30 AM', '01:00 PM'],
    avatar: 'https://images.unsplash.com/photo-1594824813566-8185b378f7d5?auto=format&fit=crop&w=400&q=80',
    location: 'Building C - Room 108'
  },
  {
    id: 31,
    name: 'Dr. Elena Rostova',
    specialty: 'Dermatology',
    title: 'Cosmetic & Clinical Dermatologist',
    qualification: 'MBBS, MD (Dermatology)',
    experience: '9 years',
    rating: 4.9,
    reviews: 175,
    fee: '$100',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timeSlots: ['10:00 AM', '11:15 AM', '02:30 PM', '04:30 PM'],
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    location: 'Building B - Room 102'
  },
  {
    id: 2,
    name: 'Dr. James Sterling',
    specialty: 'General Medicine',
    title: 'Lead Consultant Physician',
    qualification: 'MBBS, MD (General Medicine)',
    experience: '18 years',
    rating: 4.92,
    reviews: 310,
    fee: '$50',
    availableDays: ['Mon'],
    timeSlots: ['09:00 AM', '10:30 AM', '11:45 AM', '12:30 PM'],
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
    location: 'Building A - Room 205'
  }
];

const fallbackPatientProfile = {
  id: '',
  patientId: '',
  patientMRN: '',
  userId: '',
  fullName: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dob: '',
  dateOfBirth: '',
  gender: 'Male',
  bloodGroup: '',
  height: '',
  weight: '',
  address: '',
  relativeName: '',
  relativeRelationship: '',
  relativePhone: '',
  emergencyContact: {
    name: '',
    relation: '',
    phone: '',
  },
  allergies: [],
  allergiesRaw: '',
  chronicConditions: [],
  pastSurgeries: [],
  insurance: null
};

export const normalizeProfile = (raw) => {
  if (!raw) return null;
  const firstName = raw.FirstName || raw.firstName ? formatPersonName(raw.FirstName || raw.firstName) : '';
  const lastName = raw.LastName || raw.lastName ? formatPersonName(raw.LastName || raw.lastName) : '';
  const rawFullName = raw.FullName || raw.fullName || (firstName ? `${firstName} ${lastName}`.trim() : (raw.Username || raw.username || ''));
  const fullName = rawFullName ? formatPersonName(rawFullName) : 'Patient';
  const allergiesRaw = raw.Allergies ?? raw.allergies;
  const allergiesList = Array.isArray(allergiesRaw)
    ? allergiesRaw
    : (allergiesRaw && allergiesRaw !== 'None' ? allergiesRaw.split(',').map(s => s.trim()).filter(Boolean) : []);

  const relativeName = raw.RelativeName || raw.relativeName ? formatPersonName(raw.RelativeName || raw.relativeName) : '';
  const relativeRelationship = raw.RelativeRelationship || raw.relativeRelationship || '';
  const relativePhone = raw.RelativePhone || raw.relativePhone || '';

  return {
    ...raw,
    id: raw.PatientMRN || raw.patientMRN || (raw.PatientId ? `PAT-${raw.PatientId}` : 'PAT-PENDING'),
    patientId: raw.PatientId || raw.patientId || '',
    patientMRN: raw.PatientMRN || raw.patientMRN || '',
    userId: raw.UserId || raw.userId || '',
    firstName: firstName || (fullName ? fullName.split(' ')[0] : 'Patient'),
    lastName: lastName || (fullName ? fullName.split(' ').slice(1).join(' ') : ''),
    fullName: fullName || 'Patient',
    email: raw.Email || raw.email || '',
    phone: raw.Phone || raw.phone || '',
    dob: raw.DateOfBirth ? raw.DateOfBirth.split('T')[0] : (raw.dob || raw.dateOfBirth || ''),
    dateOfBirth: raw.DateOfBirth ? raw.DateOfBirth.split('T')[0] : (raw.dateOfBirth || raw.dob || ''),
    gender: raw.Gender || raw.gender || 'Male',
    bloodGroup: raw.BloodGroup || raw.bloodGroup || '',
    address: raw.Address || raw.address || '',
    height: raw.Height !== undefined && raw.Height !== null ? `${raw.Height}` : (raw.height ? `${raw.height}` : ''),
    weight: raw.Weight !== undefined && raw.Weight !== null ? `${raw.Weight}` : (raw.weight ? `${raw.weight}` : ''),
    allergies: allergiesList,
    allergiesRaw: typeof allergiesRaw === 'string' ? allergiesRaw : (allergiesList.length > 0 ? allergiesList.join(', ') : ''),
    relativeName,
    relativeRelationship,
    relativePhone,
    emergencyContact: {
      name: relativeName,
      relation: relativeRelationship,
      phone: relativePhone
    },
    chronicConditions: raw.chronicConditions || [],
    pastSurgeries: raw.pastSurgeries || [],
    insurance: raw.insurance || null
  };
};

export const normalizeAppointment = (raw) => {
  const dt = formatAppointmentDateTime(raw.AppointmentDateTime || raw.appointmentDateTime);
  const id = raw.AppointmentId || raw.id || raw.appointmentId;
  const status = raw.Status || raw.status || 'Scheduled';
  const rawDoctorName = raw.DoctorName || raw.doctorName || 'Doctor';
  const doctorName = formatDoctorDisplayName(rawDoctorName);
  const doctorSpecialty = raw.DepartmentName || raw.departmentName || raw.Specialization || raw.specialty || raw.doctorSpecialty || 'General Medicine';

  return {
    ...raw,
    id: typeof id === 'number' ? `APT-${id}` : id,
    rawId: raw.AppointmentId || raw.appointmentId || id,
    appointmentId: raw.AppointmentId || raw.appointmentId || id,
    doctorId: raw.DoctorId || raw.doctorId,
    departmentId: raw.DepartmentId || raw.departmentId,
    departmentName: doctorSpecialty,
    DepartmentName: doctorSpecialty,
    doctorName,
    doctorSpecialty,
    specialization: doctorSpecialty,
    doctorAvatar: raw.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    date: dt.date,
    time: dt.time,
    time24: dt.time24,
    appointmentDateTime: raw.AppointmentDateTime || raw.appointmentDateTime,
    displayDateTime: dt.display,
    status,
    reason: raw.Reason || raw.reason || 'Consultation',
    patientPhone: raw.PatientPhone || raw.patientPhone || '',
    mode: raw.mode || 'In-Person',
    location: raw.location || 'Building A - Consultation Room',
    fee: raw.fee || '₹1000',
    paymentStatus: raw.paymentStatus || 'Pending'
  };
};

export const normalizeDocument = (raw) => {
  const id = raw.DocumentId || raw.documentId || raw.id;
  const uploadedAtRaw = raw.UploadedAt || raw.uploadedAt;
  const uploadedAtFormatted = uploadedAtRaw ? formatAppointmentDateTime(uploadedAtRaw).display : 'Recent';

  return {
    ...raw,
    id: typeof id === 'number' ? `DOC-${id}` : (id || `DOC-${Date.now()}`),
    documentId: raw.DocumentId || raw.documentId || id,
    documentName: raw.DocumentName || raw.documentName || raw.FileName || 'Document',
    fileName: raw.FileName || raw.fileName || 'file',
    fileType: raw.FileType || raw.fileType || 'application/pdf',
    documentType: raw.DocumentType || raw.documentType || 'Report',
    documentSource: raw.DocumentSource || raw.documentSource || 'Present',
    uploadedAt: uploadedAtFormatted,
    uploadedAtRaw: uploadedAtRaw
  };
};

export const PatientProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return typeof window !== 'undefined' && Boolean(sessionStorage.getItem('authToken'));
  });

  const [hasProfile, setHasProfile] = useState(null); // null = unknown, true = exists, false = missing
  const [activeTab, setActiveTab] = useState('dashboard');
  const [patient, setPatient] = useState(() => {
    try {
      const stored = sessionStorage.getItem('patient_profile');
      if (stored) return JSON.parse(stored);
      const authUser = sessionStorage.getItem('authUser');
      if (authUser) {
        const parsed = JSON.parse(authUser);
        const name = parsed.FullName || parsed.fullName || parsed.name || parsed.Username || parsed.username || '';
        if (name) {
          return {
            ...fallbackPatientProfile,
            fullName: name,
            firstName: name.split(' ')[0],
            email: parsed.Email || parsed.email || '',
            userId: parsed.UserId || parsed.id || '',
          };
        }
      }
    } catch { }
    return fallbackPatientProfile;
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [doctors, setDoctors] = useState(initialDoctors);
  const [departments, setDepartments] = useState([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [doctorsMeta, setDoctorsMeta] = useState({ total: initialDoctors.length, page: 1, pageSize: 10, totalPages: 1 });
  const [appointments, setAppointments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);

  const [paidInvoiceIds, setPaidInvoiceIds] = useState(() => {
    try {
      const stored = localStorage.getItem('care_paid_invoices');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      const stored = localStorage.getItem('care_patient_notifications');
      return stored ? JSON.parse(stored) : [
        {
          id: 'notif-welcome',
          title: 'Welcome to Lunar Health',
          message: 'Your dynamic patient portal is active. You can manage your profile, schedule appointments, and upload clinical records.',
          time: 'Just now',
          read: false,
          type: 'appointment'
        }
      ];
    } catch {
      return [];
    }
  });

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => {
      const updated = [{ id: `notif-${Date.now()}`, time: 'Just now', read: false, ...notif }, ...prev];
      try {
        localStorage.setItem('care_patient_notifications', JSON.stringify(updated.slice(0, 30)));
      } catch (e) { }
      return updated;
    });
  }, []);

  // Dynamically compute invoices from appointments
  const invoices = useMemo(() => {
    return (appointments || []).map((apt) => {
      const aptId = apt.rawId || apt.appointmentId || apt.id;
      const invId = `INV-APT-${aptId}`;
      const feeNum = parseFloat(String(apt.fee || '100').replace(/[^0-9.]/g, '')) || 100;
      const isPaid = Boolean(paidInvoiceIds[invId]);
      const paidInfo = paidInvoiceIds[invId] || {};

      return {
        id: invId,
        service: `${apt.doctorSpecialty || apt.specialization || 'Clinical'} Consultation`,
        doctor: apt.doctorName || 'Specialist Doctor',
        date: apt.date || 'Scheduled',
        dueDate: apt.date || 'Immediate',
        amount: feeNum,
        status: isPaid ? 'Paid' : (apt.paymentStatus === 'Paid' ? 'Paid' : 'Pending'),
        paidDate: paidInfo.paidDate || null,
        method: paidInfo.method || 'Credit Card',
        items: [
          { description: `Consultation & Exam (${apt.mode || 'In-Person'})`, cost: feeNum }
        ]
      };
    });
  }, [appointments, paidInvoiceIds]);

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(false);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Synchronized refs for stable access in callbacks without triggering effect re-runs
  const patientRef = useRef(patient);
  patientRef.current = patient;

  const hasProfileRef = useRef(hasProfile);
  hasProfileRef.current = hasProfile;

  const appointmentsRef = useRef(appointments);
  appointmentsRef.current = appointments;

  const documentsRef = useRef(documents);
  documentsRef.current = documents;

  // In-flight active promise tracking (shares promises across concurrent callers)
  const inFlightProfileRef = useRef(null);
  const inFlightAppointmentsRef = useRef(null);
  const inFlightDocumentsRef = useRef(null);

  // State initialization flags to avoid repeated fetches on re-renders or tab switches
  const hasFetchedAppointmentsRef = useRef(false);
  const hasFetchedDocumentsRef = useRef(false);
  const lastSyncedTokenRef = useRef(null);

  // Helper to detect if a call is an explicit user-requested refresh
  const isForceRefresh = (opts) => {
    if (!opts) return false;
    if (typeof opts === 'boolean') return opts;
    if (opts.force) return true;
    // Detect React synthetic events or DOM events (e.g. from onClick={fetchAppointments})
    if (opts.nativeEvent || opts._reactName || opts.target) return true;
    return false;
  };

  // Fetch Patient Profile from API (deduplicated & cached)
  const fetchProfile = useCallback(async (options = {}) => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return null;

    const force = isForceRefresh(options);

    // If data already exists in memory and this is not a force-refresh, reuse existing state
    if (!force && patientRef.current && (patientRef.current.patientId || patientRef.current.patientMRN)) {
      return patientRef.current;
    }

    // In-flight deduplication: return existing active promise
    if (inFlightProfileRef.current) {
      return inFlightProfileRef.current;
    }

    setIsLoadingProfile(true);
    setApiError(null);

    const promise = (async () => {
      try {
        const res = await patientService.getProfile({ force });
        const profileData = res?.data || (res?.PatientId || res?.patientId || res?.FullName || res?.fullName ? res : null);
        if (profileData) {
          const normalized = normalizeProfile(profileData);
          setPatient(normalized);
          patientRef.current = normalized;
          setHasProfile(true);
          hasProfileRef.current = true;
          try {
            sessionStorage.setItem('patient_profile', JSON.stringify(normalized));
          } catch { }
          return normalized;
        }
        return null;
      } catch (err) {
        if (err.status === 404) {
          setHasProfile(false);
          hasProfileRef.current = false;
          try {
            const authUser = sessionStorage.getItem('authUser');
            if (authUser) {
              const parsed = JSON.parse(authUser);
              const rawName = parsed.FullName || parsed.fullName || parsed.name || parsed.Username || parsed.username || '';
              if (rawName) {
                setPatient((prev) => {
                  const updated = {
                    ...prev,
                    fullName: rawName,
                    firstName: rawName.split(' ')[0],
                    email: parsed.Email || parsed.email || prev.email,
                    userId: parsed.UserId || parsed.id || prev.userId,
                  };
                  patientRef.current = updated;
                  return updated;
                });
              }
            }
          } catch { }
        } else {
          console.error('Failed to load profile:', err);
        }
        return null;
      } finally {
        setIsLoadingProfile(false);
        inFlightProfileRef.current = null;
      }
    })();

    inFlightProfileRef.current = promise;
    return promise;
  }, []);

  // Fetch Appointments from API (deduplicated & cached)
  const fetchAppointments = useCallback(async (options = {}) => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return [];

    const force = isForceRefresh(options);

    // If appointments already loaded and not force-refreshing, reuse existing state
    if (!force && hasFetchedAppointmentsRef.current && Array.isArray(appointmentsRef.current) && appointmentsRef.current.length > 0) {
      return appointmentsRef.current;
    }

    // In-flight deduplication: return existing active promise
    if (inFlightAppointmentsRef.current) {
      return inFlightAppointmentsRef.current;
    }

    setIsLoadingAppointments(true);

    const promise = (async () => {
      try {
        const res = await patientService.getAppointments({ force });
        if (Array.isArray(res?.data)) {
          const normalizedList = res.data.map(normalizeAppointment);
          setAppointments(normalizedList);
          appointmentsRef.current = normalizedList;
          hasFetchedAppointmentsRef.current = true;
          return normalizedList;
        }
        return [];
      } catch (err) {
        console.error('Failed to load appointments:', err);
        return [];
      } finally {
        setIsLoadingAppointments(false);
        inFlightAppointmentsRef.current = null;
      }
    })();

    inFlightAppointmentsRef.current = promise;
    return promise;
  }, []);

  // Fetch Documents from API (deduplicated & cached)
  const fetchDocuments = useCallback(async (options = {}) => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return [];

    const force = isForceRefresh(options);

    // If documents already loaded and not force-refreshing, reuse existing state
    if (!force && hasFetchedDocumentsRef.current && Array.isArray(documentsRef.current) && documentsRef.current.length > 0) {
      return documentsRef.current;
    }

    // In-flight deduplication: return existing active promise
    if (inFlightDocumentsRef.current) {
      return inFlightDocumentsRef.current;
    }

    setIsLoadingDocuments(true);

    const promise = (async () => {
      try {
        const res = await patientService.getDocuments({ force });
        if (Array.isArray(res?.data)) {
          const normalizedList = res.data.map(normalizeDocument);
          setDocuments(normalizedList);
          documentsRef.current = normalizedList;
          hasFetchedDocumentsRef.current = true;
          return normalizedList;
        }
        return [];
      } catch (err) {
        console.error('Failed to load documents:', err);
        return [];
      } finally {
        setIsLoadingDocuments(false);
        inFlightDocumentsRef.current = null;
      }
    })();

    inFlightDocumentsRef.current = promise;
    return promise;
  }, []);

  // Fetch Doctor Departments from API 1: GET /patient-appointments/doctors/departments
  const fetchDepartments = useCallback(async (options = {}) => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return [];

    setIsLoadingDepartments(true);
    try {
      const res = await patientService.getDoctorDepartments(options);
      const list = Array.isArray(res?.data) ? res.data : [];
      setDepartments(list);
      return list;
    } catch (err) {
      console.error('Failed to load doctor departments:', err);
      return [];
    } finally {
      setIsLoadingDepartments(false);
    }
  }, []);

  // Fetch Doctors from API 2: GET /patient-appointments/doctors?departmentId=...&page=...
  const fetchDoctors = useCallback(async (params = {}) => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return { doctors: [], meta: { total: 0, page: 1, pageSize: 10, totalPages: 1 } };

    setIsLoadingDoctors(true);
    try {
      const res = await patientService.getDoctors(params);
      const rawList = Array.isArray(res?.data) ? res.data : [];
      const normalizedList = rawList.map(normalizeDoctor);
      const meta = res?.meta || {
        total: normalizedList.length,
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        totalPages: 1
      };

      if (normalizedList.length > 0) {
        setDoctors(normalizedList);
      }
      setDoctorsMeta(meta);
      return { doctors: normalizedList, meta };
    } catch (err) {
      console.error('Failed to load doctors:', err);
      return { doctors: [], meta: { total: 0, page: 1, pageSize: 10, totalPages: 1 } };
    } finally {
      setIsLoadingDoctors(false);
    }
  }, []);

  // Sync doctor availability schedules and fees dynamically from backend
  const syncDoctorSchedules = useCallback(async () => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return;

    try {
      // 1. Fetch departments (API 1) and doctors (API 2)
      await fetchDepartments();
      const docsRes = await fetchDoctors({ page: 1, pageSize: 50 });
      let doctorList = (docsRes.doctors && docsRes.doctors.length > 0) ? docsRes.doctors : initialDoctors;

      // 2. Fetch weekly working schedules for the doctors
      const updated = await Promise.all(
        doctorList.map(async (doc) => {
          try {
            const sched = await patientService.getDoctorAvailability(doc.id);
            if (Array.isArray(sched) && sched.length > 0) {
              const daysMap = {
                Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed',
                Thursday: 'Thu', Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun'
              };
              const rawDays = [...new Set(sched.map((s) => s.DayOfWeek))];
              const shortDays = rawDays.map((d) => daysMap[d] || d);
              const fee = sched[0]?.ConsultationFee;
              return {
                ...doc,
                availableDays: shortDays.length > 0 ? shortDays : doc.availableDays,
                fee: fee ? `₹${fee}` : doc.fee,
                dbSchedule: sched
              };
            }
          } catch { }
          return doc;
        })
      );
      setDoctors(updated);
    } catch { }
  }, [fetchDepartments, fetchDoctors]);

  // Sync initial state on mount or auth change
  useEffect(() => {
    const syncAuth = () => {
      const token = sessionStorage.getItem('authToken');
      const isAuth = Boolean(token);
      setIsAuthenticated(isAuth);

      if (isAuth) {
        // Prevent duplicate execution for the same active session token
        if (lastSyncedTokenRef.current !== token) {
          lastSyncedTokenRef.current = token;
          fetchProfile();
          fetchAppointments();
          fetchDocuments();
          syncDoctorSchedules();
        }
      } else {
        lastSyncedTokenRef.current = null;
        hasFetchedAppointmentsRef.current = false;
        hasFetchedDocumentsRef.current = false;
        setHasProfile(false);
        hasProfileRef.current = false;
        setAppointments([]);
        appointmentsRef.current = [];
        setDocuments([]);
        documentsRef.current = [];
      }
    };

    syncAuth();

    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth-change', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth-change', syncAuth);
    };
  }, [fetchProfile, fetchAppointments, fetchDocuments, syncDoctorSchedules]);

  // Login
  const loginUser = async (usernameOrEmail, password) => {
    setApiError(null);
    try {
      const res = await patientService.login({ usernameOrEmail, password });
      const token = res.data?.token || res.token;
      const user = res.data?.user || res.user || { username: usernameOrEmail };

      if (token) {
        sessionStorage.setItem('authToken', token);
        sessionStorage.setItem('authUser', JSON.stringify({ ...user, role: 'patient' }));
        setIsAuthenticated(true);
        lastSyncedTokenRef.current = token;

        // Pre-seed patient state from login user info immediately
        const initialName = user.FullName || user.fullName || user.Username || user.username || usernameOrEmail;
        setPatient((prev) => {
          const updated = {
            ...prev,
            fullName: initialName,
            firstName: initialName.split(' ')[0],
            email: user.Email || user.email || '',
            userId: user.UserId || user.id || '',
          };
          patientRef.current = updated;
          return updated;
        });

        // Load profile and related data once with force: true
        await Promise.allSettled([
          fetchProfile({ force: true }),
          fetchAppointments({ force: true }),
          fetchDocuments({ force: true }),
          syncDoctorSchedules(),
        ]);

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth-change'));
        }

        setActiveTab('dashboard');
        return true;
      }
      return false;
    } catch (err) {
      setApiError(err.message);
      throw err;
    }
  };

  // Logout: cleanly clear patient authentication without affecting SuperAdmin or other sessions
  const logoutUser = () => {
    // clearInFlightRequests();
    lastSyncedTokenRef.current = null;
    hasFetchedAppointmentsRef.current = false;
    hasFetchedDocumentsRef.current = false;
    inFlightProfileRef.current = null;
    inFlightAppointmentsRef.current = null;
    inFlightDocumentsRef.current = null;

    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('authUser');
    sessionStorage.removeItem('patient_profile');
    try { localStorage.removeItem('care_patient_token'); } catch { }

    setIsAuthenticated(false);
    setHasProfile(false);
    hasProfileRef.current = false;
    setAppointments([]);
    appointmentsRef.current = [];
    setDocuments([]);
    documentsRef.current = [];
    setPatient(fallbackPatientProfile);
    patientRef.current = fallbackPatientProfile;
    setActiveTab('dashboard'); // Avoid landing on registration or login tab inside dashboard

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
      window.dispatchEvent(new Event('storage'));
      window.location.replace('/login');
    }
  };

  // Register Patient: single registration endpoint creates user account and patient profile automatically
  const registerUser = async (userData) => {
    setApiError(null);
    try {
      const res = await patientService.register(userData);
      return res;
    } catch (err) {
      setApiError(err.message);
      throw err;
    }
  };

  // Create Profile (delegates to updateProfile as registration creates profile)
  const createProfile = async (profileData) => {
    return updateProfile(profileData);
  };

  // Update Profile: calls PUT /patient-profile with complete profile payload
  const updateProfile = async (profileData) => {
    try {
      const res = await patientService.updateProfile(profileData);
      const updatedData = res?.data || (res?.PatientId || res?.patientId ? res : null);
      if (updatedData) {
        const normalized = normalizeProfile(updatedData);
        setPatient(normalized);
        patientRef.current = normalized;
        setHasProfile(true);
        hasProfileRef.current = true;
        try {
          sessionStorage.setItem('patient_profile', JSON.stringify(normalized));
        } catch { }
      } else {
        await fetchProfile({ force: true });
      }
      return res;
    } catch (err) {
      throw err;
    }
  };

  // Book Appointment
  const addAppointment = async (bookingData) => {
    try {
      const res = await patientService.bookAppointment({
        doctorId: Number(bookingData.doctorId),
        departmentId: bookingData.departmentId !== undefined && bookingData.departmentId !== null
          ? Number(bookingData.departmentId)
          : undefined,
        appointmentDateTime: bookingData.appointmentDateTime,
        appointmentType: bookingData.appointmentType || 'OPD',
        reason: bookingData.reason,
        specialization: bookingData?.doctorSpecialty,
      });

      // Refresh list from API with force: true
      await fetchAppointments({ force: true });

      const rawCreated = res?.data || bookingData;
      const created = normalizeAppointment({
        ...bookingData,
        ...rawCreated,
        appointmentId: rawCreated.AppointmentId || rawCreated.appointmentId,
        mode: bookingData.mode || (bookingData.appointmentType === 'Video Consultation' ? 'Video Call' : 'In-Person'),
        location: bookingData.location,
        fee: bookingData.fee,
        doctorAvatar: bookingData.doctorAvatar
      });

      // Add confirmation notification
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'Appointment Booked Successfully',
        message: `Your appointment with ${created.doctorName} on ${created.date} at ${created.time} has been confirmed.`,
        time: 'Just now',
        read: false,
        type: 'appointment'
      };
      setNotifications((prev) => [newNotif, ...prev]);

      return created;
    } catch (err) {
      throw err;
    }
  };

  // Cancel Appointment
  const cancelAppointment = async (appointmentId) => {
    try {
      // Extract numeric ID if formatted as "APT-7"
      const rawId = typeof appointmentId === 'string' && appointmentId.startsWith('APT-')
        ? appointmentId.replace('APT-', '')
        : appointmentId;

      await patientService.cancelAppointment(rawId);
      await fetchAppointments({ force: true });
    } catch (err) {
      throw err;
    }
  };

  // Reschedule Appointment
  const rescheduleAppointment = async (appointmentId, newAppointmentDateTime) => {
    try {
      const rawId = typeof appointmentId === 'string' && appointmentId.startsWith('APT-')
        ? appointmentId.replace('APT-', '')
        : appointmentId;

      const res = await patientService.rescheduleAppointment(rawId, newAppointmentDateTime);
      await fetchAppointments({ force: true });

      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'Appointment Rescheduled',
        message: res?.message || 'Your appointment has been successfully rescheduled.',
        time: 'Just now',
        read: false,
        type: 'appointment'
      };
      setNotifications((prev) => [newNotif, ...prev]);

      return res;
    } catch (err) {
      throw err;
    }
  };

  // Upload Document
  const uploadDocument = async (formData) => {
    try {
      const res = await patientService.uploadDocument(formData);
      await fetchDocuments({ force: true });
      addNotification({
        title: 'Document Uploaded',
        message: `Your medical file has been uploaded successfully.`,
        type: 'report'
      });
      return res;
    } catch (err) {
      throw err;
    }
  };

  // Pay invoice handler
  const payInvoice = (invoiceId, method) => {
    const today = new Date().toISOString().split('T')[0];
    setPaidInvoiceIds((prev) => {
      const update = {
        ...prev,
        [invoiceId]: { paidDate: today, method: method || 'Credit Card' }
      };
      try {
        localStorage.setItem('care_paid_invoices', JSON.stringify(update));
      } catch (e) { }
      return update;
    });

    addNotification({
      title: 'Payment Successful',
      message: `Invoice ${invoiceId} was successfully settled via ${method || 'Credit Card'}.`,
      type: 'invoice'
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem('care_patient_notifications', JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
  };

  const startBookingWithDoctor = (doc) => {
    setSelectedDoctorForBooking(doc);
    setActiveTab('book');
  };

  return (
    <PatientContext.Provider value={{
      isAuthenticated,
      setIsAuthenticated,
      hasProfile,
      setHasProfile,
      isMobileSidebarOpen,
      setIsMobileSidebarOpen,
      toggleMobileSidebar: () => setIsMobileSidebarOpen((prev) => !prev),
      activeTab,
      setActiveTab,
      patient: patient || fallbackPatientProfile,
      setPatient,
      doctors: doctors || initialDoctors,
      departments: departments || [],
      setDepartments,
      fetchDepartments,
      fetchDoctors,
      doctorsMeta,
      setDoctorsMeta,
      isLoadingDepartments,
      isLoadingDoctors,
      appointments: appointments || [],
      setAppointments,
      documents: documents || [],
      setDocuments,
      reports: documents || [],
      setReports: setDocuments,
      invoices: invoices || [],
      payInvoice,
      notifications: notifications || [],
      setNotifications,
      addNotification,
      selectedDoctorForBooking,
      setSelectedDoctorForBooking,
      isLoadingProfile,
      isLoadingAppointments,
      isLoadingDocuments,
      apiError,
      setApiError,
      loginUser,
      logoutUser,
      registerUser,
      fetchProfile,
      fetchAppointments,
      fetchDocuments,
      createProfile,
      updateProfile,
      addAppointment,
      cancelAppointment,
      rescheduleAppointment,
      uploadDocument,
      downloadDocument: patientService.downloadDocument,
      getDoctorSlots: patientService.getDoctorSlots,
      getDoctorAvailability: patientService.getDoctorAvailability,
      markAllNotificationsRead,
      startBookingWithDoctor
    }}>
      {children}
    </PatientContext.Provider>
  );
};

export const usePatient = () => {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
};

export default PatientContext;