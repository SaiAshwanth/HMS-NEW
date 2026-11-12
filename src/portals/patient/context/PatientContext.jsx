import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { patientService, formatAppointmentDateTime } from '../services/patientService';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';

const PatientContext = createContext();

const initialDoctors = [
  {
    id: 1,
    name: 'Dr. Marcus Vance',
    specialty: 'Cardiology',
    title: 'Senior Interventional Cardiologist',
    experience: '14 years',
    rating: 4.9,
    reviews: 128,
    fee: '$120',
    availableDays: ['Mon', 'Wed', 'Fri'],
    timeSlots: ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM'],
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    location: 'Building A - Room 304'
  },
  {
    id: 2,
    name: 'Dr. Sophia Chen',
    specialty: 'Neurology',
    title: 'Chief Neuro Physician',
    experience: '11 years',
    rating: 4.85,
    reviews: 94,
    fee: '$140',
    availableDays: ['Tue', 'Thu', 'Sat'],
    timeSlots: ['10:00 AM', '01:00 PM', '03:30 PM', '05:00 PM'],
    avatar: 'https://images.unsplash.com/photo-1594824813566-8185b378f7d5?auto=format&fit=crop&w=400&q=80',
    location: 'Building B - Room 108'
  },
  {
    id: 3,
    name: 'Dr. Aris Thorne',
    specialty: 'Orthopedics',
    title: 'Joint Replacement Specialist',
    experience: '16 years',
    rating: 4.95,
    reviews: 210,
    fee: '$110',
    availableDays: ['Mon', 'Tue', 'Thu'],
    timeSlots: ['08:30 AM', '11:00 AM', '02:30 PM', '04:00 PM'],
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
    location: 'Building C - Room 201'
  },
  {
    id: 4,
    name: 'Dr. Elena Rostova',
    specialty: 'Dermatology',
    title: 'Cosmetic & Clinical Dermatologist',
    experience: '9 years',
    rating: 4.9,
    reviews: 175,
    fee: '$95',
    availableDays: ['Wed', 'Fri', 'Sat'],
    timeSlots: ['09:30 AM', '12:00 PM', '03:00 PM'],
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    location: 'Building A - Room 102'
  },
  {
    id: 5,
    name: 'Dr. James Sterling',
    specialty: 'General Medicine',
    title: 'Internal Medicine Lead',
    experience: '18 years',
    rating: 4.92,
    reviews: 310,
    fee: '$85',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timeSlots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:30 PM', '05:00 PM'],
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
  const doctorSpecialty = raw.Specialization || raw.specialty || raw.doctorSpecialty || 'General Medicine';

  return {
    ...raw,
    id: typeof id === 'number' ? `APT-${id}` : id,
    rawId: raw.AppointmentId || raw.appointmentId || id,
    appointmentId: raw.AppointmentId || raw.appointmentId || id,
    doctorId: raw.DoctorId || raw.doctorId,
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
    fee: raw.fee || '$100',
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
    } catch {}
    return fallbackPatientProfile;
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [doctors] = useState(initialDoctors);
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

  // Fetch Patient Profile from API
  const fetchProfile = useCallback(async () => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return;

    setIsLoadingProfile(true);
    setApiError(null);
    try {
      const res = await patientService.getProfile();
      const profileData = res?.data || (res?.PatientId || res?.patientId || res?.FullName || res?.fullName ? res : null);
      if (profileData) {
        const normalized = normalizeProfile(profileData);
        setPatient(normalized);
        setHasProfile(true);
        try {
          sessionStorage.setItem('patient_profile', JSON.stringify(normalized));
        } catch {}
      }
    } catch (err) {
      if (err.status === 404) {
        setHasProfile(false);
        try {
          const authUser = sessionStorage.getItem('authUser');
          if (authUser) {
            const parsed = JSON.parse(authUser);
            const rawName = parsed.FullName || parsed.fullName || parsed.name || parsed.Username || parsed.username || '';
            if (rawName) {
              setPatient((prev) => ({
                ...prev,
                fullName: rawName,
                firstName: rawName.split(' ')[0],
                email: parsed.Email || parsed.email || prev.email,
                userId: parsed.UserId || parsed.id || prev.userId,
              }));
            }
          }
        } catch {}
      } else {
        console.error('Failed to load profile:', err);
      }
    } finally {
      setIsLoadingProfile(false);
    }
  }, []);

  // Fetch Appointments from API
  const fetchAppointments = useCallback(async () => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return;

    setIsLoadingAppointments(true);
    try {
      const res = await patientService.getAppointments();
      if (Array.isArray(res?.data)) {
        const normalizedList = res.data.map(normalizeAppointment);
        setAppointments(normalizedList);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setIsLoadingAppointments(false);
    }
  }, []);

  // Fetch Documents from API
  const fetchDocuments = useCallback(async () => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return;

    setIsLoadingDocuments(true);
    try {
      const res = await patientService.getDocuments();
      if (Array.isArray(res?.data)) {
        const normalizedList = res.data.map(normalizeDocument);
        setDocuments(normalizedList);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setIsLoadingDocuments(false);
    }
  }, []);

  // Sync initial state on mount or auth change
  useEffect(() => {
    const syncAuth = () => {
      const token = sessionStorage.getItem('authToken');
      const isAuth = Boolean(token);
      setIsAuthenticated(isAuth);
      if (isAuth) {
        fetchProfile();
        fetchAppointments();
        fetchDocuments();
      } else {
        setHasProfile(false);
        setAppointments([]);
        setDocuments([]);
      }
    };

    syncAuth();

    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth-change', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth-change', syncAuth);
    };
  }, [fetchProfile, fetchAppointments, fetchDocuments]);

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

        // Pre-seed patient state from login user info immediately
        const initialName = user.FullName || user.fullName || user.Username || user.username || usernameOrEmail;
        setPatient((prev) => ({
          ...prev,
          fullName: initialName,
          firstName: initialName.split(' ')[0],
          email: user.Email || user.email || '',
          userId: user.UserId || user.id || '',
        }));

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth-change'));
        }

        // Load profile and related data
        await fetchProfile();
        await fetchAppointments();
        await fetchDocuments();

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
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('authUser');
    sessionStorage.removeItem('patient_profile');
    try { localStorage.removeItem('care_patient_token'); } catch {}

    setIsAuthenticated(false);
    setHasProfile(false);
    setAppointments([]);
    setDocuments([]);
    setPatient(fallbackPatientProfile);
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
    try {
      const res = await patientService.updateProfile(profileData);
      setHasProfile(true);
      await fetchProfile();
      return res;
    } catch (err) {
      throw err;
    }
  };

  // Update Profile: calls PUT /patient-profile with complete profile payload
  const updateProfile = async (profileData) => {
    try {
      const res = await patientService.updateProfile(profileData);
      setHasProfile(true);
      await fetchProfile();
      return res;
    } catch (err) {
      throw err;
    }
  };

  // Book Appointment
  const addAppointment = async (bookingData) => {
    try {
      const res = await patientService.bookAppointment({
        doctorId: bookingData.doctorId,
        appointmentDateTime: bookingData.appointmentDateTime,
        reason: bookingData.reason
      });

      // Refresh list from API
      await fetchAppointments();

      const created = res.data ? normalizeAppointment(res.data) : bookingData;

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
      await fetchAppointments();
    } catch (err) {
      throw err;
    }
  };

  // Upload Document
  const uploadDocument = async (formData) => {
    try {
      const res = await patientService.uploadDocument(formData);
      await fetchDocuments();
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
      uploadDocument,
      downloadDocument: patientService.downloadDocument,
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