import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { patientService, formatAppointmentDateTime, normalizeDoctor, normalizePrescription } from '../services/patientService';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';
import { findPatientEmergencyContact, savePatientEmergencyContact } from '../../../utils/patientEmergencyCache.js';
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
  gender: '',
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

  const rawRelativeName =
    raw.RelativeName ??
    raw.relativeName ??
    raw.relative_name ??
    raw.relative?.name ??
    raw.relative?.fullName ??
    raw.Relative?.Name ??
    raw.Relative?.FullName ??
    raw.EmergencyContactName ??
    raw.emergencyContactName ??
    raw.emergency_contact_name ??
    raw.emergencyContact?.name ??
    raw.EmergencyContact?.Name ??
    raw.emergencyName ??
    '';

  const rawRelativeRelationship =
    raw.RelativeRelationship ??
    raw.relativeRelationship ??
    raw.relative_relationship ??
    raw.RelativeRelation ??
    raw.relativeRelation ??
    raw.relative_relation ??
    raw.Relationship ??
    raw.relationship ??
    raw.relative?.relationship ??
    raw.relative?.relation ??
    raw.Relative?.Relationship ??
    raw.Relative?.Relation ??
    raw.EmergencyContactRelationship ??
    raw.emergencyContactRelationship ??
    raw.emergency_contact_relationship ??
    raw.EmergencyContactRelation ??
    raw.emergencyContactRelation ??
    raw.emergencyContact?.relationship ??
    raw.emergencyContact?.relation ??
    raw.EmergencyContact?.Relationship ??
    raw.EmergencyContact?.Relation ??
    raw.emergencyRelation ??
    '';

  const rawRelativePhone =
    raw.RelativePhone ??
    raw.relativePhone ??
    raw.relative_phone ??
    raw.relative?.phone ??
    raw.Relative?.Phone ??
    raw.EmergencyContactPhone ??
    raw.emergencyContactPhone ??
    raw.emergency_contact_phone ??
    raw.emergencyContact?.phone ??
    raw.EmergencyContact?.Phone ??
    raw.emergencyPhone ??
    '';

  let relativeName = rawRelativeName ? formatPersonName(String(rawRelativeName).trim()) : '';
  let relativeRelationship = rawRelativeRelationship ? String(rawRelativeRelationship).trim() : '';
  let relativePhone = rawRelativePhone ? String(rawRelativePhone).trim() : '';

  // If the profile API omitted any emergency contact field, hydrate from registration cache
  if (!relativeName || !relativeRelationship || !relativePhone) {
    const cachedEmergency = findPatientEmergencyContact({
      userId: raw.UserId || raw.userId || '',
      patientId: raw.PatientId || raw.patientId || '',
      patientMRN: raw.PatientMRN || raw.patientMRN || raw.mrn || '',
      username: raw.Username || raw.username || '',
      email: raw.Email || raw.email || '',
      phone: raw.Phone || raw.phone || '',
      fullName: fullName || rawFullName || '',
      firstName,
      lastName,
    });
    if (cachedEmergency) {
      if (!relativeName && cachedEmergency.relativeName) {
        relativeName = formatPersonName(cachedEmergency.relativeName);
      }
      if (!relativeRelationship && cachedEmergency.relativeRelationship) {
        relativeRelationship = cachedEmergency.relativeRelationship;
      }
      if (!relativePhone && cachedEmergency.relativePhone) {
        relativePhone = cachedEmergency.relativePhone;
      }
    }
  }

  return {
    ...raw,
    id: raw.PatientMRN || raw.patientMRN || (raw.PatientId ? `PAT-${raw.PatientId}` : 'PAT-PENDING'),
    patientId: raw.PatientId || raw.patientId || '',
    patientMRN: raw.PatientMRN || raw.patientMRN || '',
    userId: raw.UserId || raw.userId || '',
    username: raw.Username || raw.username || '',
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
    relative: {
      name: relativeName,
      relationship: relativeRelationship,
      phone: relativePhone
    },
    emergencyContact: {
      name: relativeName,
      relation: relativeRelationship,
      relationship: relativeRelationship,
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
  const rawStatus = raw.Status || raw.status || 'Scheduled';
  const rawDoctorName = raw.DoctorName || raw.doctorName || 'Doctor';
  const doctorName = formatDoctorDisplayName(rawDoctorName);
  const doctorSpecialty = raw.DepartmentName || raw.departmentName || raw.Specialization || raw.specialty || raw.doctorSpecialty || 'General Medicine';

  // BUG_041 & BUG_026: Accurate location and fee mapping
  const location = raw.OpdCabin || raw.opdCabin || raw.Location || raw.location || raw.doctor?.opdCabin || 'OPD Suite 201';
  const rawFeeNum = raw.ConsultationFee ?? raw.consultationFee ?? raw.fee ?? raw.Fee ?? raw.doctor?.consultationFee ?? 300;
  const cleanFeeNum = typeof rawFeeNum === 'number'
    ? rawFeeNum
    : (parseFloat(String(rawFeeNum).replace(/[^0-9.]/g, '')) || 300);
  const feeDisplay = `₹${cleanFeeNum}`;

  // BUG_054: If appointment date has strictly passed (before today) and status is still scheduled, normalize to Completed
  // NOTE: Today's appointments (aptRawDate === todayStr) remain active/today so they show in Upcoming Consultations.
  let status = rawStatus;
  const appointmentIso = raw.AppointmentDateTime || raw.appointmentDateTime;
  if (appointmentIso && (rawStatus.toLowerCase() === 'scheduled' || rawStatus.toLowerCase() === 'rescheduled' || rawStatus.toLowerCase() === 'upcoming' || rawStatus.toLowerCase() === 'booked')) {
    const aptRawDate = dt.date || String(appointmentIso).slice(0, 10);
    const todayStr = getLocalDateStr(0);
    if (aptRawDate && aptRawDate < todayStr) {
      status = 'Completed';
    }
  }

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
    location,
    consultationFee: cleanFeeNum,
    ConsultationFee: cleanFeeNum,
    fee: feeDisplay,
    paymentStatus: raw.paymentStatus || 'Pending'
  };
};

export const normalizeDocument = (raw) => {
  if (!raw) return null;
  const id = raw.DocumentId ?? raw.documentId ?? raw.id;
  const uploadedAtRaw = raw.UploadedAt ?? raw.uploadedAt ?? raw.createdAt ?? raw.CreatedAt;
  const uploadedAtFormatted = uploadedAtRaw ? formatAppointmentDateTime(uploadedAtRaw).display : '';

  return {
    ...raw,
    id: typeof id === 'number' ? `DOC-${id}` : (id || `DOC-${Date.now()}`),
    documentId: id,
    documentName: raw.DocumentName || raw.documentName || raw.FileName || raw.fileName || 'Medical Document',
    fileName: raw.FileName || raw.fileName || '',
    fileType: raw.FileType || raw.fileType || raw.mimeType || '',
    documentType: raw.DocumentType || raw.documentType || 'Report',
    documentSource: raw.DocumentSource || raw.documentSource || 'Present',
    uploadedAt: uploadedAtFormatted,
    uploadedAtRaw: uploadedAtRaw,
    doctorName: raw.DoctorName || raw.doctorName || raw.doctor?.name || '',
    department: raw.DepartmentName || raw.departmentName || '',
    notes: raw.Notes || raw.notes || raw.ClinicalNotes || raw.clinicalNotes || raw.Description || raw.description || '',
    status: raw.Status || raw.status || '',
    results: Array.isArray(raw.Results || raw.results) ? (raw.Results || raw.results) : null
  };
};

const getLocalDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const addDaysToDateStr = (dateStr, offsetDays = 1) => {
  const match = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return getLocalDateStr(offsetDays);
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const extractAppointmentDateStr = (apt) => {
  const rawDate = apt?.date || apt?.appointmentDateTime || apt?.AppointmentDateTime || '';
  const match = String(rawDate).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
};

const INACTIVE_APPOINTMENT_STATUSES = new Set([
  'cancelled',
  'canceled',
  'completed',
  'noshow',
  'no-show',
  'no show',
  'missed',
  'rejected',
]);

const isReminderEligibleAppointment = (apt) => {
  if (!apt) return false;
  const status = String(apt.status || apt.Status || 'scheduled').trim().toLowerCase();
  return !INACTIVE_APPOINTMENT_STATUSES.has(status);
};

export const PatientProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return typeof window !== 'undefined' && Boolean(sessionStorage.getItem('authToken'));
  });

  const [hasProfile, setHasProfile] = useState(null); // null = unknown, true = exists, false = missing
  const [activeTab, setActiveTab] = useState('dashboard');
  const [patient, setPatient] = useState(() => {
    try {
      const rawAuthUser = sessionStorage.getItem('authUser');
      const authUser = rawAuthUser ? JSON.parse(rawAuthUser) : null;
      const stored = sessionStorage.getItem('patient_profile');

      if (stored) {
        const parsedStored = JSON.parse(stored);
        if (authUser) {
          const authUid = String(authUser.UserId || authUser.userId || authUser.id || '').trim();
          const storedUid = String(parsedStored.userId || parsedStored.UserId || '').trim();
          const authEmail = String(authUser.Email || authUser.email || '').trim().toLowerCase();
          const storedEmail = String(parsedStored.email || parsedStored.Email || '').trim().toLowerCase();
          const uidMismatch = authUid && storedUid && authUid !== storedUid;
          const emailMismatch = authEmail && storedEmail && authEmail !== storedEmail;
          if (!uidMismatch && !emailMismatch) {
            return normalizeProfile(parsedStored);
          }
          sessionStorage.removeItem('patient_profile');
        } else {
          return normalizeProfile(parsedStored);
        }
      }

      if (authUser) {
        const name = authUser.FullName || authUser.fullName || authUser.name || authUser.Username || authUser.username || '';
        const cachedEmergency = findPatientEmergencyContact(authUser);
        if (name || cachedEmergency) {
          const relName = cachedEmergency?.relativeName || '';
          const relRelation = cachedEmergency?.relativeRelationship || '';
          const relPhone = cachedEmergency?.relativePhone || '';
          return {
            ...fallbackPatientProfile,
            fullName: name,
            firstName: name ? name.split(' ')[0] : '',
            email: authUser.Email || authUser.email || '',
            userId: authUser.UserId || authUser.userId || authUser.id || '',
            username: authUser.Username || authUser.username || '',
            relativeName: relName,
            relativeRelationship: relRelation,
            relativePhone: relPhone,
            relative: { name: relName, relationship: relRelation, phone: relPhone },
            emergencyContact: { name: relName, relation: relRelation, relationship: relRelation, phone: relPhone },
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
  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionsMeta, setPrescriptionsMeta] = useState({
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 1,
    summary: { Total: 0, Active: 0, RefillDue: 0, TodayCount: 0, TotalMeds: 0 }
  });
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);

  const [paidInvoiceIds, setPaidInvoiceIds] = useState(() => {
    try {
      const stored = localStorage.getItem('care_paid_invoices');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [todayDateKey, setTodayDateKey] = useState(() => getLocalDateStr(0));

  useEffect(() => {
    const interval = setInterval(() => {
      const nextKey = getLocalDateStr(0);
      setTodayDateKey((prev) => (prev === nextKey ? prev : nextKey));
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const [readReminderIds, setReadReminderIds] = useState(() => {
    try {
      const stored = localStorage.getItem('care_patient_read_reminders');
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

  // Dynamically generate appointment reminders for today's and tomorrow's active appointments
  const appointmentReminders = useMemo(() => {
    const todayStr = todayDateKey;
    const tomorrowStr = addDaysToDateStr(todayStr, 1);

    const matching = (appointments || [])
      .filter((apt) => {
        if (!isReminderEligibleAppointment(apt)) return false;
        const aptDate = extractAppointmentDateStr(apt);
        return aptDate === todayStr || aptDate === tomorrowStr;
      })
      .sort((a, b) => {
        const dateA = extractAppointmentDateStr(a);
        const dateB = extractAppointmentDateStr(b);
        if (dateA !== dateB) return dateA.localeCompare(dateB);
        const timeA = String(a.time24 || a.time || '');
        const timeB = String(b.time24 || b.time || '');
        return timeA.localeCompare(timeB);
      });

    return matching.map((apt) => {
      const aptDate = extractAppointmentDateStr(apt);
      const isToday = aptDate === todayStr;
      const dayTag = isToday ? 'today' : 'tomorrow';
      const aptKey = apt.rawId || apt.appointmentId || apt.id || `${aptDate}-${apt.time24 || apt.time}`;
      const timeKey = apt.time24 || apt.time || 'slot';
      const reminderId = `reminder-${aptKey}-${aptDate}-${timeKey}-${dayTag}`;
      const timeLabel = apt.time || apt.time24 || 'Scheduled time';
      const doctorLabel = apt.doctorName || 'your doctor';
      const deptLabel = apt.doctorSpecialty || apt.departmentName || '';

      return {
        id: reminderId,
        isReminder: true,
        reminderDay: dayTag,
        type: 'reminder',
        appointmentId: apt.id,
        doctorName: doctorLabel,
        department: deptLabel,
        appointmentDate: aptDate,
        appointmentTime: timeLabel,
        status: apt.status || 'Scheduled',
        title: isToday ? "Today's Appointment Reminder" : "Tomorrow's Appointment Reminder",
        message: `Reminder: Appointment with ${doctorLabel}${deptLabel ? ` (${deptLabel})` : ''} ${isToday ? 'today' : 'tomorrow'} at ${timeLabel}.`,
        time: isToday ? `Today · ${timeLabel}` : `Tomorrow · ${timeLabel}`,
        read: Boolean(readReminderIds[reminderId]),
      };
    });
  }, [appointments, todayDateKey, readReminderIds]);

  const allNotifications = useMemo(() => {
    return [...appointmentReminders, ...(notifications || [])];
  }, [appointmentReminders, notifications]);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => {
      const updated = [{ id: `notif-${Date.now()}`, time: 'Just now', read: false, ...notif }, ...prev];
      try {
        localStorage.setItem('care_patient_notifications', JSON.stringify(updated.slice(0, 30)));
      } catch (e) { }
      return updated;
    });
  }, []);

  // Dynamically compute invoices from appointments (BUG_026 & BUG_048)
  const invoices = useMemo(() => {
    return (appointments || []).map((apt) => {
      const aptId = apt.rawId || apt.appointmentId || apt.id;
      const invId = `INV-APT-${aptId}`;
      const feeNum = apt.consultationFee ?? (parseFloat(String(apt.fee || '300').replace(/[^0-9.]/g, '')) || 300);
      const isPaid = Boolean(paidInvoiceIds[invId]);
      const paidInfo = paidInvoiceIds[invId] || {};
      const isAptCancelled = String(apt.status || '').toLowerCase() === 'cancelled' || String(apt.status || '').toLowerCase() === 'canceled';

      // BUG_048: If appointment is cancelled, invoice status must be 'Cancelled'
      let invoiceStatus = 'Pending';
      if (isAptCancelled) {
        invoiceStatus = 'Cancelled';
      } else if (isPaid || apt.paymentStatus === 'Paid') {
        invoiceStatus = 'Paid';
      }

      return {
        id: invId,
        service: `${apt.doctorSpecialty || apt.specialization || 'Clinical'} Consultation`,
        doctor: apt.doctorName || 'Specialist Doctor',
        date: apt.date || 'Scheduled',
        dueDate: apt.date || 'Immediate',
        amount: feeNum,
        status: invoiceStatus,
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
  const [documentsError, setDocumentsError] = useState(null);
  const [isLoadingPrescriptions, setIsLoadingPrescriptions] = useState(false);
  const [prescriptionsError, setPrescriptionsError] = useState(null);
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

  const prescriptionsRef = useRef(prescriptions);
  prescriptionsRef.current = prescriptions;

  // In-flight active promise tracking (shares promises across concurrent callers)
  const inFlightProfileRef = useRef(null);
  const inFlightAppointmentsRef = useRef(null);
  const inFlightDocumentsRef = useRef(null);
  const inFlightPrescriptionsRef = useRef(null);

  // State initialization flags to avoid repeated fetches on re-renders or tab switches
  const hasFetchedAppointmentsRef = useRef(false);
  const hasFetchedDocumentsRef = useRef(false);
  const hasFetchedPrescriptionsRef = useRef(false);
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
        const rawData = res?.data;
        const profileData =
          (rawData?.profile && typeof rawData.profile === 'object' ? rawData.profile : null) ||
          (rawData?.patient && typeof rawData.patient === 'object' ? rawData.patient : null) ||
          (rawData && typeof rawData === 'object' ? rawData : null) ||
          (res?.PatientId || res?.patientId || res?.FullName || res?.fullName ? res : null);
        if (profileData) {
          const normalized = normalizeProfile(profileData);
          if (normalized.relativeName || normalized.relativeRelationship || normalized.relativePhone) {
            savePatientEmergencyContact(normalized);
          }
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
          // Merge any uncancelled locally booked appointments for today or upcoming dates
          let merged = [...normalizedList];
          try {
            const storedLocal = JSON.parse(localStorage.getItem('care_local_booked_appointments') || '[]');
            const todayStr = getLocalDateStr(0);
            storedLocal.forEach((localApt) => {
              const localNorm = normalizeAppointment(localApt);
              const localId = String(localNorm.id || localNorm.rawId || localNorm.appointmentId || '');
              const exists = merged.some(m => String(m.id || m.rawId || m.appointmentId || '') === localId);
              const aptDate = localNorm.date || String(localNorm.appointmentDateTime || '').slice(0, 10);
              if (!exists && aptDate >= todayStr && String(localNorm.status).toLowerCase() !== 'cancelled') {
                merged.unshift(localNorm);
              }
            });
          } catch (e) { }

          setAppointments(merged);
          appointmentsRef.current = merged;
          hasFetchedAppointmentsRef.current = true;
          return merged;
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
    setDocumentsError(null);

    const promise = (async () => {
      try {
        const res = await patientService.getDocuments({ force });
        const rawList = Array.isArray(res?.data)
          ? res.data
          : (Array.isArray(res?.data?.documents) ? res.data.documents : (Array.isArray(res) ? res : []));
        const normalizedList = rawList.map(normalizeDocument).filter(Boolean);
        setDocuments(normalizedList);
        documentsRef.current = normalizedList;
        hasFetchedDocumentsRef.current = true;
        return normalizedList;
      } catch (err) {
        console.error('Failed to load documents:', err);
        setDocumentsError(err.message || 'Failed to load medical records.');
        return [];
      } finally {
        setIsLoadingDocuments(false);
        inFlightDocumentsRef.current = null;
      }
    })();

    inFlightDocumentsRef.current = promise;
    return promise;
  }, []);

  // Fetch Present Prescriptions from API: GET /patient-prescriptions?page=...&pageSize=...
  const fetchPrescriptions = useCallback(async (options = {}) => {
    const token = sessionStorage.getItem('authToken');
    if (!token) return { prescriptions: [], meta: { total: 0, page: 1, pageSize: 10, totalPages: 1 } };

    const force = isForceRefresh(options);
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 10;
    const search = options?.search;
    const status = options?.status;
    const category = options?.category;

    const isSimpleDefaultFetch = !search && (!status || status === 'all') && (!category || category === 'all') && page === 1;

    // Reuse existing data if not force-refreshing and already loaded for simple default query
    if (!force && isSimpleDefaultFetch && hasFetchedPrescriptionsRef.current && Array.isArray(prescriptionsRef.current) && prescriptionsRef.current.length > 0) {
      return { prescriptions: prescriptionsRef.current, meta: prescriptionsMeta };
    }

    if (inFlightPrescriptionsRef.current && isSimpleDefaultFetch) {
      return inFlightPrescriptionsRef.current;
    }

    setIsLoadingPrescriptions(true);
    setPrescriptionsError(null);

    const promise = (async () => {
      try {
        const res = await patientService.getPrescriptions({
          page,
          pageSize,
          search,
          status,
          category,
          force
        });

        const rawList = Array.isArray(res?.data)
          ? res.data
          : (Array.isArray(res?.data?.prescriptions) ? res.data.prescriptions : []);

        const normalizedList = rawList.map(normalizePrescription).filter(Boolean);

        const meta = res?.meta || {
          total: normalizedList.length,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(normalizedList.length / pageSize)),
          summary: {
            Total: normalizedList.length,
            Active: normalizedList.filter((p) => p.status === 'Active').length,
            RefillDue: normalizedList.filter((p) => p.status === 'Refill Due').length,
            TodayCount: normalizedList.filter((p) => p.date === new Date().toISOString().split('T')[0]).length,
            TotalMeds: normalizedList.reduce((acc, p) => acc + (p.medicines?.length || 0), 0)
          }
        };

        setPrescriptions(normalizedList);
        prescriptionsRef.current = normalizedList;
        setPrescriptionsMeta(meta);
        hasFetchedPrescriptionsRef.current = true;
        return { prescriptions: normalizedList, meta };
      } catch (err) {
        console.error('Failed to load prescriptions:', err);
        setPrescriptionsError(err.message || 'Failed to load present prescriptions.');
        return { prescriptions: [], meta: { total: 0, page: 1, pageSize: 10, totalPages: 1 } };
      } finally {
        setIsLoadingPrescriptions(false);
        inFlightPrescriptionsRef.current = null;
      }
    })();

    if (isSimpleDefaultFetch) {
      inFlightPrescriptionsRef.current = promise;
    }
    return promise;
  }, []);

  // Fetch Full Details of One Prescription: GET /patient-prescriptions/{id}
  const getPrescriptionDetails = useCallback(async (prescriptionId, options = {}) => {
    try {
      const res = await patientService.getPrescriptionDetails(prescriptionId, options);
      const rawData = res?.data || res;
      if (rawData) {
        return normalizePrescription(rawData);
      }
      return null;
    } catch (err) {
      console.error('Failed to get prescription details:', err);
      throw err;
    }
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

  // Sync initial state on mount or auth change
  // NOTE: Do NOT prefetch departments, doctors, or doctor-availability schedules here.
  // Those APIs are loaded lazily only when the user opens the Book Appointment screen
  // and selects a specific doctor and date.
  useEffect(() => {
    const syncAuth = () => {
      const token = sessionStorage.getItem('authToken');
      const isAuth = Boolean(token);
      setIsAuthenticated(isAuth);

      if (isAuth) {
        // Prevent duplicate execution for the same active session token
        if (lastSyncedTokenRef.current !== token) {
          lastSyncedTokenRef.current = token;
          fetchProfile({ force: true });
          fetchAppointments();
          fetchDocuments();
          fetchPrescriptions();
        }
      } else {
        lastSyncedTokenRef.current = null;
        hasFetchedAppointmentsRef.current = false;
        hasFetchedDocumentsRef.current = false;
        hasFetchedPrescriptionsRef.current = false;
        inFlightPrescriptionsRef.current = null;
        setHasProfile(false);
        hasProfileRef.current = false;
        setAppointments([]);
        appointmentsRef.current = [];
        setDocuments([]);
        documentsRef.current = [];
        setPrescriptions([]);
        prescriptionsRef.current = [];
        setPrescriptionsMeta({
          total: 0,
          page: 1,
          pageSize: 10,
          totalPages: 1,
          summary: { Total: 0, Active: 0, RefillDue: 0, TodayCount: 0, TotalMeds: 0 }
        });
      }
    };

    syncAuth();

    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth-change', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth-change', syncAuth);
    };
  }, [fetchProfile, fetchAppointments, fetchDocuments, fetchPrescriptions]);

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
          fetchPrescriptions({ force: true }),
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
    hasFetchedPrescriptionsRef.current = false;
    inFlightProfileRef.current = null;
    inFlightAppointmentsRef.current = null;
    inFlightDocumentsRef.current = null;
    inFlightPrescriptionsRef.current = null;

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
    setPrescriptions([]);
    prescriptionsRef.current = [];
    setPrescriptionsMeta({
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      summary: { Total: 0, Active: 0, RefillDue: 0, TodayCount: 0, TotalMeds: 0 }
    });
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
      // Clear any prior patient's credentials/cached profile (BUG_044)
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('authUser');
      sessionStorage.removeItem('patient_profile');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete axiosInstance.defaults.headers.common['Authorization'];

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
      const rawData = res?.data;
      const updatedData =
        (rawData?.profile && typeof rawData.profile === 'object' ? rawData.profile : null) ||
        (rawData?.patient && typeof rawData.patient === 'object' ? rawData.patient : null) ||
        (rawData && typeof rawData === 'object' ? rawData : null) ||
        (res?.PatientId || res?.patientId ? res : null);

      const submittedRelName = (profileData.relativeName || profileData.emergencyName || '').trim();
      const submittedRelRelation = (profileData.relativeRelationship || profileData.emergencyRelation || '').trim();
      const submittedRelPhone = String(profileData.relativePhone || profileData.emergencyPhone || '').replace(/\D/g, '').slice(-10);

      if (updatedData) {
        const mergedData = {
          ...updatedData,
          relativeName:
            updatedData.RelativeName ??
            updatedData.relativeName ??
            (submittedRelName || undefined),
          relativeRelationship:
            updatedData.RelativeRelationship ??
            updatedData.relativeRelationship ??
            (submittedRelRelation || undefined),
          relativePhone:
            updatedData.RelativePhone ??
            updatedData.relativePhone ??
            (submittedRelPhone || undefined),
        };
        const normalized = normalizeProfile(mergedData);
        savePatientEmergencyContact({
          ...normalized,
          relativeName: normalized.relativeName || submittedRelName,
          relativeRelationship: normalized.relativeRelationship || submittedRelRelation,
          relativePhone: normalized.relativePhone || submittedRelPhone,
        });
        setPatient(normalized);
        patientRef.current = normalized;
        setHasProfile(true);
        hasProfileRef.current = true;
        try {
          sessionStorage.setItem('patient_profile', JSON.stringify(normalized));
        } catch { }
      } else {
        savePatientEmergencyContact({
          ...(patientRef.current || {}),
          email: profileData.email || patientRef.current?.email,
          phone: profileData.phone || patientRef.current?.phone,
          fullName: profileData.fullName || patientRef.current?.fullName,
          relativeName: submittedRelName,
          relativeRelationship: submittedRelRelation,
          relativePhone: submittedRelPhone,
        });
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
        consultationFee: bookingData.consultationFee,
        fee: bookingData.fee
      });

      const rawCreated = res?.data || bookingData;
      const created = normalizeAppointment({
        ...bookingData,
        ...rawCreated,
        appointmentId: rawCreated.AppointmentId || rawCreated.appointmentId,
        mode: bookingData.mode || (bookingData.appointmentType === 'Video Consultation' ? 'Video Call' : 'In-Person'),
        location: bookingData.location,
        consultationFee: bookingData.consultationFee,
        fee: bookingData.fee,
        doctorAvatar: bookingData.doctorAvatar
      });

      // Save to local booked appointments cache so newly booked appointments are immediately persistent
      try {
        const storedLocal = JSON.parse(localStorage.getItem('care_local_booked_appointments') || '[]');
        const updatedLocal = [created, ...storedLocal.filter(x => String(x.id || x.rawId || x.appointmentId) !== String(created.id || created.rawId || created.appointmentId))].slice(0, 20);
        localStorage.setItem('care_local_booked_appointments', JSON.stringify(updatedLocal));
      } catch (e) { }

      // Immediately ensure appointments state contains the newly booked appointment
      setAppointments((prev) => {
        const idToMatch = String(created.id || created.rawId || created.appointmentId || '');
        const exists = (prev || []).some((a) => {
          const aId = String(a.id || a.rawId || a.appointmentId || '');
          return aId === idToMatch;
        });
        const updated = exists ? prev : [created, ...(prev || [])];
        appointmentsRef.current = updated;
        return updated;
      });

      // Refresh list from API with force: true
      await fetchAppointments({ force: true });

      // Add confirmation notification
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'Appointment Booked Successfully',
        message: `Your appointment with ${created.doctorName} on ${created.date} at ${created.time} has been confirmed.`,
        time: 'Just now',
        read: false,
        type: 'appointment'
      };
      addNotification(newNotif);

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

      // Remove or mark cancelled in care_local_booked_appointments
      try {
        const storedLocal = JSON.parse(localStorage.getItem('care_local_booked_appointments') || '[]');
        const updatedLocal = storedLocal.filter(x => {
          const xId = String(x.id || x.rawId || x.appointmentId || '').replace(/^APT-/i, '');
          return xId !== String(rawId);
        });
        localStorage.setItem('care_local_booked_appointments', JSON.stringify(updatedLocal));
      } catch (e) { }

      const cancelTime = new Date().toISOString();
      // Optimistically update appointment with explicit cancelled status & timestamp
      setAppointments((prev) => (prev || []).map((apt) => {
        const aptRawId = String(apt.id || apt.appointmentId || apt.rawId || '').replace(/^APT-/i, '');
        if (aptRawId === String(rawId)) {
          return {
            ...apt,
            status: 'Cancelled',
            cancelledAt: cancelTime,
            updatedAt: cancelTime,
          };
        }
        return apt;
      }));

      // Post cancellation notification with timestamp for activity stream
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'Appointment Cancelled',
        message: 'Your appointment has been successfully cancelled.',
        time: 'Just now',
        timestamp: cancelTime,
        read: false,
        type: 'appointment'
      };
      setNotifications((prev) => [newNotif, ...prev]);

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

  // Delete Document
  const deleteDocument = async (documentId) => {
    try {
      const rawId = typeof documentId === 'string' && documentId.startsWith('DOC-')
        ? documentId.replace(/^DOC-/i, '')
        : documentId;

      const res = await patientService.deleteDocument(rawId);

      setDocuments((prev) => {
        const updated = (prev || []).filter((doc) => {
          const docRawId = String(doc.documentId ?? doc.id ?? '').replace(/^DOC-/i, '');
          return docRawId !== String(rawId);
        });
        documentsRef.current = updated;
        return updated;
      });

      await fetchDocuments({ force: true });

      addNotification({
        title: 'Document Deleted',
        message: res?.message || 'Your medical document has been removed from your records.',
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

  const markNotificationRead = useCallback((notificationId) => {
    if (!notificationId) return;
    const idStr = String(notificationId);
    if (idStr.startsWith('reminder-')) {
      setReadReminderIds((prev) => {
        if (prev[idStr]) return prev;
        const updated = { ...prev, [idStr]: true };
        try {
          localStorage.setItem('care_patient_read_reminders', JSON.stringify(updated));
        } catch (e) { }
        return updated;
      });
      return;
    }

    setNotifications((prev) => {
      const updated = prev.map((n) => (String(n.id) === idStr ? { ...n, read: true } : n));
      try {
        localStorage.setItem('care_patient_notifications', JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (appointmentReminders.length > 0) {
      setReadReminderIds((prev) => {
        const updated = { ...prev };
        appointmentReminders.forEach((r) => {
          updated[r.id] = true;
        });
        try {
          localStorage.setItem('care_patient_read_reminders', JSON.stringify(updated));
        } catch (e) { }
        return updated;
      });
    }

    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem('care_patient_notifications', JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
  }, [appointmentReminders]);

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
      prescriptions: prescriptions || [],
      patientPrescriptions: prescriptions || [],
      setPrescriptions,
      prescriptionsMeta,
      setPrescriptionsMeta,
      isLoadingPrescriptions,
      prescriptionsError,
      fetchPrescriptions,
      getPrescriptionDetails,
      invoices: invoices || [],
      payInvoice,
      notifications: allNotifications || [],
      appointmentReminders: appointmentReminders || [],
      setNotifications,
      addNotification,
      markNotificationRead,
      selectedDoctorForBooking,
      setSelectedDoctorForBooking,
      isLoadingProfile,
      isLoadingAppointments,
      isLoadingDocuments,
      documentsError,
      setDocumentsError,
      getDocumentDetails: patientService.getDocumentDetails,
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
      deleteDocument,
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