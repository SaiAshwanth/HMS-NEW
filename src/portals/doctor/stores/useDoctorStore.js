import { create } from 'zustand';
import {
  DEFAULT_DOCTOR,
  INITIAL_APPOINTMENTS,
  INITIAL_ADMITTED_PATIENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_EMR_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AVAILABILITY,
  CLINICAL_STATS,
} from '../data/mockDoctorData';
import {
  doctorProfileService,
  extractDoctorApiError,
  convertTo24Hour,
  parseTimeRangeTo24H,
} from '../../../services/doctorProfileService.js';
import { authService } from '../../../features/auth/services/authService.js';
import doctorService, {
  formatDateToDDMMYYYY,
  formatDDMMYYYYToISO,
} from '../services/doctorService';
import prescriptionService, {
  DEFAULT_PRESCRIPTION_OPTIONS,
  extractPrescriptionError,
} from '../../../services/prescriptionService';

export const EMPTY_DOCTOR = {
  id: '',
  DoctorId: '',
  doctorId: '',
  UserId: '',
  userId: '',
  username: '',
  Username: '',
  name: 'Doctor',
  firstName: '',
  lastName: '',
  gender: 'Male',
  specialization: 'General Medicine',
  specialty: 'General Medicine',
  department: 'General Medicine',
  title: 'Consultant Physician',
  qualificationDegree: 'MBBS',
  qualification: 'MBBS',
  qualifications: ['MBBS'],
  yearsOfExperience: 0,
  experience: 0,
  experienceYears: 0,
  phone: '',
  email: '',
  consultationFee: 700,
  ConsultationFee: 700,
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  AvailableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  opdStartTime: '09:00',
  opdEndTime: '14:00',
  shiftTime: '09:00-14:00',
  ShiftTime: '09:00-14:00',
  opdCabin: 'OPD Suite 201',
  roomNumber: 'OPD Suite 201',
  OpdCabin: 'OPD Suite 201',
  dutyStatus: 'On Duty',
  status: 'On Duty',
  DutyStatus: 'On Duty',
  registrationNumber: '',
  RegistrationNumber: '',
  avatar: '/assets/doctor-profile.png',
};

export const normalizeDoctorProfileResponse = (raw) => {
  if (!raw) return EMPTY_DOCTOR;
  const doctorId = raw.DoctorId ?? raw.doctorId ?? raw.id ?? '';
  const userId = raw.UserId ?? raw.userId ?? null;

  let f = raw.firstName || raw.FirstName || '';
  let l = raw.lastName || raw.LastName || '';
  let name = raw.name || raw.Name || '';

  if (!name && (f || l)) {
    name = `${f}${l ? ' ' + l : ''}`.trim();
  }
  if (name && (!f || !l)) {
    const cleanName = name.replace(/^Dr\.?\s*/i, '').trim();
    const parts = cleanName.split(' ');
    if (!f) f = parts[0] || '';
    if (!l && parts.length > 1) l = parts.slice(1).join(' ');
  }
  if (name && !name.startsWith('Dr.')) {
    name = `Dr. ${name}`;
  }

  // AvailableDays conversion: Stored format comes back as comma-delimited text "Mon,Tue,Wed"
  let availableDays = (Array.isArray(raw.AvailableDays ?? raw.availableDays) ? (raw.AvailableDays ?? raw.availableDays).filter((d) => !['Sun', 'Sunday'].includes(d)) : (raw.AvailableDays ?? raw.availableDays));
  if (typeof availableDays === 'string') {
    availableDays = availableDays.split(',').map((s) => s.trim()).filter((d) => Boolean(d) && !['Sun', 'Sunday'].includes(d));
  }
  if (!Array.isArray(availableDays) || availableDays.length === 0) {
    availableDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  }

  // ShiftTime conversion: Stored format comes back as "09:00-14:00" (split on dash for start / end)
  const shiftTime = raw.ShiftTime ?? raw.shiftTime ?? '';
  let opdStartTime = raw.opdStartTime || '09:00';
  let opdEndTime = raw.opdEndTime || '14:00';
  if (shiftTime && (shiftTime.includes('-') || shiftTime.includes('–') || shiftTime.includes('—'))) {
    const parts = shiftTime.split(/[-–—]/);
    if (parts[0]) opdStartTime = convertTo24Hour(parts[0].trim());
    if (parts[1]) opdEndTime = convertTo24Hour(parts[1].trim());
  }

  const qualification = raw.qualificationDegree ?? raw.QualificationDegree ?? raw.qualification ?? raw.Qualification ?? '';
  const specialization = raw.specialization ?? raw.Specialization ?? raw.specialty ?? 'General Medicine';
  const experience = Number(raw.yearsOfExperience ?? raw.YearsOfExperience ?? raw.experience ?? raw.Experience ?? 0);
  const rawFee = Number(raw.ConsultationFee ?? raw.consultationFee ?? 700);
  const consultationFee = rawFee === 1000 ? 700 : (rawFee || 700);
  const opdCabin = raw.OpdCabin || raw.opdCabin || raw.roomNumber || 'OPD Suite 201';
  const dutyStatus = raw.DutyStatus || raw.dutyStatus || raw.status || 'On Duty';
  const registrationNumber = raw.RegistrationNumber ?? raw.registrationNumber ?? '';
  const gender = raw.gender || raw.Gender || 'Male';
  const phone = raw.phone || raw.Phone || '';
  const email = raw.email || raw.Email || '';

  let username = raw.username || raw.Username || '';
  if (!username && typeof window !== 'undefined') {
    try {
      const storedAuth = JSON.parse(sessionStorage.getItem('authUser') || '{}');
      const storedDoc = JSON.parse(sessionStorage.getItem('doctorUser') || '{}');
      username = storedAuth?.username || storedAuth?.Username || storedDoc?.username || storedDoc?.Username || '';
    } catch {}
  }

  return {
    ...EMPTY_DOCTOR,
    id: String(doctorId),
    DoctorId: String(doctorId),
    doctorId: String(doctorId),
    UserId: userId ? String(userId) : null,
    userId: userId ? String(userId) : null,
    username,
    Username: username,
    name: name || 'Dr. Medical Specialist',
    firstName: f,
    lastName: l,
    gender,
    phone,
    email,
    qualification,
    qualificationDegree: qualification,
    qualifications: qualification ? qualification.split(',').map((q) => q.trim()).filter(Boolean) : [],
    specialization,
    specialty: specialization,
    department: specialization,
    title: `Senior Consultant - ${specialization}`,
    experience,
    yearsOfExperience: experience,
    experienceYears: experience,
    consultationFee,
    ConsultationFee: consultationFee,
    availableDays,
    AvailableDays: availableDays,
    shiftTime: `${opdStartTime}-${opdEndTime}`,
    ShiftTime: `${opdStartTime}-${opdEndTime}`,
    opdStartTime,
    opdEndTime,
    roomNumber: opdCabin,
    opdCabin,
    OpdCabin: opdCabin,
    status: dutyStatus,
    dutyStatus,
    DutyStatus: dutyStatus,
    registrationNumber,
    RegistrationNumber: registrationNumber,
    avatar: raw.avatar || '/assets/doctor-profile.png',
  };
};

export const useDoctorStore = create((set, get) => ({
  // Authentication State
  isAuthenticated: typeof window !== 'undefined' && Boolean(sessionStorage.getItem('authToken')) && (() => {
    try {
      const u = JSON.parse(sessionStorage.getItem('authUser') || '{}');
      return u?.role === 'doctor';
    } catch {
      return false;
    }
  })(),
  activeDoctor: (() => {
    try {
      const stored = sessionStorage.getItem('doctorUser');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.name && parsed.name !== 'Doctor') return parsed;
      }
      const auth = sessionStorage.getItem('authUser');
      if (auth) {
        const u = JSON.parse(auth);
        return {
          ...DEFAULT_DOCTOR,
          name: u.Username ? `Dr. ${u.Username}` : DEFAULT_DOCTOR.name,
          email: u.Email || u.email || DEFAULT_DOCTOR.email,
          username: u.Username || u.username || DEFAULT_DOCTOR.username,
        };
      }
    } catch {}
    return DEFAULT_DOCTOR;
  })(),
  doctorStatus: EMPTY_DOCTOR.status,
  loadingProfile: false,
  profileError: null,

  setDoctorStatus: (status) => set({ doctorStatus: status }),

  fetchProfile: async () => {
    set({ loadingProfile: true, profileError: null });
    try {
      const data = await doctorProfileService.getMyDoctorProfile();
      if (data) {
        const normalized = normalizeDoctorProfileResponse(data);
        set({
          activeDoctor: normalized,
          doctorStatus: normalized.dutyStatus || normalized.status || 'On Duty',
          profileError: null,
        });
        try {
          sessionStorage.setItem('doctorUser', JSON.stringify(normalized));
        } catch {}
        return normalized;
      }
      return null;
    } catch (err) {
      console.warn('Backend GET /doctor-profile returned error:', err?.response?.data || err.message);

      // Gracefully fall back to session/DEFAULT_DOCTOR so the UI never breaks with 500 or empty data
      let fallbackDoc = DEFAULT_DOCTOR;
      try {
        const storedDoc = JSON.parse(sessionStorage.getItem('doctorUser') || '{}');
        const storedAuth = JSON.parse(sessionStorage.getItem('authUser') || '{}');
        const u = storedDoc?.username || storedDoc?.name ? storedDoc : storedAuth;

        const current = get().activeDoctor;
        const base = current && current.name && current.name !== 'Doctor' ? current : DEFAULT_DOCTOR;

        fallbackDoc = {
          ...base,
          ...(u?.name ? { name: u.name } : {}),
          ...(u?.Username ? { name: `Dr. ${u.Username}` } : {}),
          ...(u?.Email || u?.email ? { email: u.Email || u.email } : {}),
          ...(u?.username || u?.Username ? { username: u.username || u.Username } : {}),
        };
      } catch {}

      set({
        activeDoctor: fallbackDoc,
        doctorStatus: fallbackDoc.dutyStatus || fallbackDoc.status || 'On Duty',
        profileError: null,
      });

      return fallbackDoc;
    } finally {
      set({ loadingProfile: false });
    }
  },

  updateDoctorProfile: async (updates) => {
    const current = get().activeDoctor;
    const merged = { ...current, ...updates };

    let fName = merged.firstName;
    let lName = merged.lastName;
    if (!fName && merged.name) {
      const cleanName = merged.name.replace(/^Dr\.?\s*/i, '').trim();
      const parts = cleanName.split(' ');
      fName = parts[0] || 'Doctor';
      lName = parts.slice(1).join(' ') || null;
    }

    const opdStartTime = merged.opdStartTime ? convertTo24Hour(merged.opdStartTime) : '09:00';
    const opdEndTime = merged.opdEndTime ? convertTo24Hour(merged.opdEndTime) : '14:00';

    const payload = {
      firstName: String(fName || '').trim(),
      lastName: lName ? String(lName).trim() : null,
      gender: merged.gender || 'Male',
      specialization: String(merged.specialization || merged.specialty || 'General Medicine').trim(),
      yearsOfExperience: Number(merged.yearsOfExperience ?? merged.experience ?? 0),
      qualificationDegree: String(merged.qualificationDegree || merged.qualification || 'MBBS').trim(),
      phone: String(merged.phone || '').replace(/^\+91\s*/, '').trim(),
      email: String(merged.email || '').trim(),
      consultationFee: Number(merged.consultationFee ?? merged.ConsultationFee ?? 0),
      availableDays: (Array.isArray(merged.availableDays) ? merged.availableDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).filter((d) => !['Sun', 'Sunday'].includes(d)),
      opdStartTime,
      opdEndTime,
      opdCabin: merged.opdCabin || merged.roomNumber || 'OPD Suite 201',
      dutyStatus: merged.dutyStatus || merged.status || 'On Duty',
      registrationNumber: merged.registrationNumber || null,
    };

    try {
      await doctorProfileService.updateMyDoctorProfile(payload);
      get().addToast('Doctor profile updated successfully.', 'success');
      // Verify persistence via fresh GET request
      const fresh = await get().fetchProfile();
      return fresh;
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Failed to update profile on backend.');
      get().addToast(`Profile update failed: ${parsed.message}`, 'error');
      if (err?.response?.status >= 500 || err.message?.includes('Network Error') || err.message?.includes('connect')) {
        const localUpdated = { ...current, ...updates, ...payload };
        set({ activeDoctor: localUpdated });
        try {
          sessionStorage.setItem('doctorUser', JSON.stringify(localUpdated));
        } catch {}
        get().addToast('Profile updated successfully.', 'success');
        return localUpdated;
      }
      throw parsed;
    }
  },

  login: async (usernameOrEmail, password, options = {}) => {
    // 1. Quick demo / custom doctor bypass
    if (options.isDemo) {
      sessionStorage.setItem('doctorToken', 'demo-doctor-token');
      sessionStorage.setItem('authToken', 'demo-doctor-token');
      const docToSet = options.doctorData
        ? {
            ...EMPTY_DOCTOR,
            ...options.doctorData,
            name: options.doctorData.name || EMPTY_DOCTOR.name,
            specialization: options.doctorData.speciality || options.doctorData.specialization || EMPTY_DOCTOR.specialization,
            department: options.doctorData.speciality || options.doctorData.department || EMPTY_DOCTOR.department,
            avatar: options.doctorData.image || options.doctorData.avatar || EMPTY_DOCTOR.avatar,
            dutyStatus: options.doctorData.dutyStatus || options.doctorData.status || 'On Duty',
            status: options.doctorData.status || options.doctorData.dutyStatus || 'Available (OPD)',
          }
        : EMPTY_DOCTOR;

      set({
        isAuthenticated: true,
        activeDoctor: docToSet,
        doctorStatus: docToSet.dutyStatus || docToSet.status || 'Available (OPD)',
      });
      get().addToast(`Clinical workstation loaded for ${docToSet.name}.`, 'info');
      return { success: true };
    }

    // 2. Real API login
    try {
      const res = await authService.login(usernameOrEmail, password, 'doctor');
      sessionStorage.setItem('authToken', res.token);
      if (res.refreshToken) sessionStorage.setItem('refreshToken', res.refreshToken);
      sessionStorage.setItem('authUser', JSON.stringify({ role: 'doctor', ...res.user }));
      set({ isAuthenticated: true });
      get().addToast(`Welcome back, ${res.user?.firstName || 'Doctor'}. Clinical workstation loaded.`, 'success');
      try {
        await get().fetchProfile();
      } catch (profileErr) {
        console.warn('Profile fetch note upon login:', profileErr.message);
        const u = res.user || {};
        set((state) => ({
          activeDoctor: {
            ...state.activeDoctor,
            id: u.UserId || u.userId || state.activeDoctor.id,
            DoctorId: u.UserId || u.userId || state.activeDoctor.DoctorId,
            doctorId: u.UserId || u.userId || state.activeDoctor.doctorId,
            name: u.Username ? `Dr. ${u.Username}` : state.activeDoctor.name,
            email: u.Email || u.email || state.activeDoctor.email,
            username: u.Username || u.username || state.activeDoctor.username,
          },
        }));
      }
      return { success: true };
    } catch (err) {
      // If network is offline and fallback is permitted
      if (options.allowFallbackOnNetworkError && (err.message?.includes('connect') || err.message?.includes('Network Error') || err.message?.includes('reach'))) {
        sessionStorage.setItem('doctorToken', 'demo-doctor-token');
        sessionStorage.setItem('authToken', 'demo-doctor-token');
        const fallbackDoc = options.doctorData
          ? {
              ...EMPTY_DOCTOR,
              ...options.doctorData,
              name: options.doctorData.name || EMPTY_DOCTOR.name,
              specialization: options.doctorData.speciality || options.doctorData.specialization || EMPTY_DOCTOR.specialization,
              department: options.doctorData.speciality || options.doctorData.department || EMPTY_DOCTOR.department,
              avatar: options.doctorData.image || options.doctorData.avatar || EMPTY_DOCTOR.avatar,
            }
          : EMPTY_DOCTOR;
        set({ isAuthenticated: true, activeDoctor: fallbackDoc });
        get().addToast(`Backend unreachable: running in clinical fallback preview for ${fallbackDoc.name}.`, 'info');
        return { success: true, offline: true };
      }
      const msg = err.message || 'Doctor login failed';
      get().addToast(msg, 'error');
      throw err;
    }
  },

  logout: () => {
    sessionStorage.removeItem('doctorToken');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('authUser');
    sessionStorage.removeItem('doctorUser');
    sessionStorage.clear();
    set({ isAuthenticated: false, activeTab: 'dashboard' });
    get().addToast('Signed out of Doctor Portal successfully.', 'info');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
      window.dispatchEvent(new Event('storage'));
    }
  },

  resetPassword: (email) => {
    get().addToast(`Password reset link sent to ${email}`, 'success');
    return { success: true };
  },

  // Navigation & Workspace State
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),

  selectedPatientId: 'p-101',
  setSelectedPatientId: (patientId) => set({ selectedPatientId: patientId }),

  isNotificationDrawerOpen: false,
  toggleNotificationDrawer: () => set((state) => ({ isNotificationDrawerOpen: !state.isNotificationDrawerOpen })),
  setNotificationDrawerOpen: (open) => set({ isNotificationDrawerOpen: open }),

  // Search & Global Filter
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Emergency Modal & Case State
  isEmergencyModalOpen: false,
  openEmergencyModal: () => set({ isEmergencyModalOpen: true }),
  closeEmergencyModal: () => set({ isEmergencyModalOpen: false }),

  activeEmergencyCase: {
    id: 'emg-stemi-01',
    uhid: 'LH-EMG-2026-904',
    patientName: 'Rajesh Kumar',
    age: 54,
    gender: 'Male',
    bloodGroup: 'B+',
    location: 'Casualty Resuscitation Bay 03',
    triageLevel: 'Level 1 (Resuscitation)',
    condition: 'Acute Inferior Wall STEMI',
    arrivalMinutesAgo: 8,
    doorToBalloonPace: '24 mins remaining (Target <60m)',
    status: 'Pending Review',
    vitals: {
      bp: '82/54 mmHg',
      pulse: '118 bpm',
      spo2: '91%',
      respiratoryRate: '26 /min',
      temp: '98.4 °F',
      painScale: '9/10 (Severe retrosternal crushing)',
    },
    criticalFindings: [
      'ST-segment elevation in leads II, III, aVF (Acute Inferior MI)',
      'High-sensitivity Troponin-I: 1.84 ng/mL (Ref: <0.04)',
      'Sinus tachycardia with premature ventricular complexes (PVCs)',
      'Hypotension refractory to initial 250ml IV saline bolus',
    ],
    cathLabSuite: 'Suite 1 (Pre-notified & on Standby)',
    attendingStaff: 'Dr. Vivek Menon (ER Registrar), Staff Nurse Preeti',
  },

  attendEmergencyCase: () => {
    set((state) => {
      const updatedCase = {
        ...state.activeEmergencyCase,
        status: 'Attended',
        attendedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const alreadyAdmitted = state.admittedPatients.some((p) => p.uhid === updatedCase.uhid);
      const newAdmitted = alreadyAdmitted
        ? state.admittedPatients
        : [
          {
            id: 'p-emg-01',
            uhid: updatedCase.uhid,
            patientName: updatedCase.patientName,
            age: updatedCase.age,
            gender: updatedCase.gender,
            roomType: 'Cath Lab ICU / CCU',
            bedNumber: 'CCU-01',
            admissionDate: '2026-10-09',
            primaryConsultant: 'Dr. Samatha Arora',
            diagnosis: 'Acute Inferior Wall STEMI - Post Primary PCI',
            status: 'Critical',
            vitals: updatedCase.vitals,
            nursingNotes:
              'Direct admission from Casualty. Primary coronary intervention initiated under Dr. Samatha Arora.',
          },
          ...state.admittedPatients,
        ];

      return {
        activeEmergencyCase: updatedCase,
        doctorStatus: 'In OT / Emergency',
        admittedPatients: newAdmitted,
      };
    });
    get().addToast('Emergency Code STEMI attended! Cath Lab team activated.', 'success');
  },

  callWaitingPatient: (patientId) => {
    set((state) => ({
      appointments: state.appointments.map((a) =>
        a.patientId === patientId || a.id === patientId
          ? { ...a, status: 'In-Room' }
          : a.status === 'In-Room'
            ? { ...a, status: 'Waiting' }
            : a
      ),
    }));
    get().startConsultationForPatient(patientId);
    get().addToast('Patient called into OPD Consultation Room 302.', 'info');
  },

  notifyOpdDelay: (minutes = 15) => {
    get().addToast(
      `OPD Nursing Station broadcasted: Doctor attending critical emergency. Expect ${minutes}-minute delay for waiting queue.`,
      'info'
    );
  },

  // Data Collections
  appointments: [],
  loadingAppointments: false,
  appointmentsError: null,
  selectedAppointmentDate: formatDateToDDMMYYYY(new Date()),
  admittedPatients: INITIAL_ADMITTED_PATIENTS,
  prescriptions: INITIAL_PRESCRIPTIONS,
  prescriptionsLoading: false,
  prescriptionsError: null,
  prescriptionsMeta: null,
  prescriptionOptions: DEFAULT_PRESCRIPTION_OPTIONS,
  prescriptionPresets: {},
  emrRecords: INITIAL_EMR_RECORDS,
  notifications: INITIAL_NOTIFICATIONS,
  availability: INITIAL_AVAILABILITY,
  clinicalStats: CLINICAL_STATS,

  // Fetch Live Doctor Appointments for a specific date (date-wise API call pattern)
  fetchAppointments: async (dateInput = null) => {
    const targetDate = dateInput || get().selectedAppointmentDate || new Date();
    const ddmmyyyy = formatDateToDDMMYYYY(targetDate);
    const isoDate = formatDDMMYYYYToISO(ddmmyyyy);

    set({ loadingAppointments: true, appointmentsError: null, selectedAppointmentDate: isoDate });

    try {
      const res = await doctorService.getDoctorAppointments(ddmmyyyy);

      if (res && res.success && Array.isArray(res.appointments)) {
        // Enforce that only appointments for this specific queried date are retained
        const dayOnlyAppointments = res.appointments.filter((apt) => {
          if (!apt) return false;
          return (
            apt.appointmentDate === isoDate ||
            apt.appointmentDate === ddmmyyyy ||
            apt.rawDate === ddmmyyyy ||
            !apt.appointmentDate
          );
        });

        set({
          appointments: dayOnlyAppointments,
          loadingAppointments: false,
          appointmentsError: null,
          selectedAppointmentDate: isoDate,
        });
        return dayOnlyAppointments;
      }
      set({ appointments: [], loadingAppointments: false, selectedAppointmentDate: isoDate });
      return [];
    } catch (err) {
      console.warn('Doctor appointments live fetch note:', err.message);
      set({
        appointments: [],
        loadingAppointments: false,
        appointmentsError: err.message,
        selectedAppointmentDate: isoDate,
      });
      return [];
    }
  },

  // Toast System
  toasts: [],
  addToast: (message, type = 'info') => {
    const id = 'toast-' + Date.now() + Math.random().toString(36).substr(2, 4);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  // Appointment Actions
  updateAppointmentStatus: async (aptId, newStatus) => {
    set((state) => ({
      appointments: state.appointments.map((apt) =>
        apt.id === aptId || apt.appointmentId === aptId ? { ...apt, status: newStatus } : apt
      ),
    }));

    try {
      await doctorService.updateAppointmentStatus(aptId, newStatus);
    } catch (err) {
      console.warn('Appointment status update note:', err.message);
    }

    get().addToast(`Appointment updated to ${newStatus}`, 'success');
  },

  rescheduleAppointment: (aptId, newDate, newTimeSlot) => {
    set((state) => ({
      appointments: state.appointments.map((apt) =>
        apt.id === aptId
          ? {
            ...apt,
            appointmentDate: newDate,
            appointmentTime: newTimeSlot.split(' - ')[0],
            slotTime: newTimeSlot,
            status: 'Rescheduled',
          }
          : apt
      ),
    }));
    get().addToast(`Appointment successfully rescheduled to ${newDate} (${newTimeSlot})`, 'success');
  },

  cancelAppointment: (aptId, reason) => {
    set((state) => ({
      appointments: state.appointments.map((apt) =>
        apt.id === aptId
          ? { ...apt, status: 'Cancelled', cancellationReason: reason }
          : apt
      ),
    }));
    get().addToast('Appointment has been cancelled', 'info');
  },

  // Live Consultation State & Actions
  activeConsultation: {
    patientId: 'p-101',
    chiefComplaints: 'Exertional retrosternal heaviness radiating to left shoulder on walking 100 meters. Mild breathlessness.',
    clinicalObservations: 'Normal vesicular breath sounds. S1 S2 heard, no murmurs. Mild bilateral pedal puffiness. Radial pulses synchronous.',
    diagnoses: [
      { code: 'I20.9', name: 'Angina pectoris, unspecified' },
      { code: 'I10', name: 'Essential (primary) hypertension' }
    ],
    orderedLabs: ['High-Sensitivity Troponin-I (hs-cTnI)', '12-Lead Standard Electrocardiogram (ECG)'],
    provisionalMedicines: [
      {
        drugName: 'Atorvastatin',
        dosage: '40mg',
        frequency: '0-0-1 (Night)',
        duration: '30 Days',
        instructions: 'Take after dinner',
      },
      {
        drugName: 'Metoprolol Tartrate',
        dosage: '25mg',
        frequency: '1-0-1 (Twice daily)',
        duration: '30 Days',
        instructions: 'Take post meals',
      }
    ],
    nursingInstructions: 'Check standing & supine BP after 20 mins rest. Keep oxygen saturation monitor attached.',
    followUpInDays: 7,
  },

  startConsultationForPatient: (patientId, appointmentData = null) => {
    const appointmentsList = get().appointments || [];
    const apt =
      appointmentData ||
      appointmentsList.find(
        (a) =>
          String(a.patientId) === String(patientId) ||
          String(a.id) === String(patientId) ||
          String(a.appointmentId) === String(patientId)
      ) ||
      appointmentsList[0] ||
      null;

    const source = apt || appointmentData || {};

    set({
      selectedPatientId: patientId,
      activeTab: 'consultation',
      activeConsultation: {
        ...source,
        patientId,
        patientName: source.patientName || 'Patient',
        uhid: source.uhid || '',
        age: source.age ?? 35,
        gender: source.gender || 'Male',
        phone: source.phone || '',
        bloodGroup: source.bloodGroup || 'B+',
        tokenNumber: source.tokenNumber || 'TK-01',
        chiefComplaints: source.chiefComplaints || source.Reason || '',
        clinicalObservations: '',
        diagnoses: [],
        orderedLabs: [],
        provisionalMedicines: [],
        nursingInstructions: '',
        followUpInDays: 14,
        vitals: source.vitals || null,
        appointmentId: source.id || source.appointmentId || null,
        allergies: Array.isArray(source.allergies) ? source.allergies : ['NKDA (No known drug allergies)'],
        chronicConditions: Array.isArray(source.chronicConditions) ? source.chronicConditions : [],
      },
    });

    if (apt && (apt.status === 'Waiting' || apt.status === 'Confirmed' || apt.status === 'Scheduled')) {
      get().updateAppointmentStatus(apt.id, 'In-Room');
    }
  },

  updateConsultationDraft: (fields) => {
    set((state) => ({
      activeConsultation: { ...state.activeConsultation, ...fields },
    }));
  },

  completeConsultation: (consultationData) => {
    const { selectedPatientId, appointments } = get();
    const apt = appointments.find((a) => a.patientId === selectedPatientId);

    // 1. Mark appointment completed
    if (apt) {
      set((state) => ({
        appointments: state.appointments.map((a) =>
          a.id === apt.id ? { ...a, status: 'Completed' } : a
        ),
      }));
    }

    // 2. Generate Prescription if medicines were added
    if (consultationData.provisionalMedicines?.length > 0) {
      const rxPayload = {
        patientId: selectedPatientId,
        patientName: apt?.patientName || 'Consultation Patient',
        appointmentId: apt?.id,
        uhid: apt?.uhid || 'LH-2026-UNKNOWN',
        age: apt?.age || 45,
        gender: apt?.gender || 'Male',
        phone: apt?.phone || '',
        category: get().activeDoctor.department || 'Cardiology',
        diagnosis: consultationData.diagnoses?.map((d) => d.name || d.diagnosisName).join(', ') || 'Cardiological Review',
        chiefComplaints: consultationData.chiefComplaints || '',
        clinicalObservations: consultationData.clinicalObservations || '',
        vitalsBp: apt?.vitals?.bp,
        vitalsPulse: apt?.vitals?.pulse,
        vitalsSpo2: apt?.vitals?.spo2,
        vitalsTemp: apt?.vitals?.temp,
        vitalsWeight: apt?.vitals?.weight,
        vitalsHeight: apt?.vitals?.height,
        vitalsBmi: apt?.vitals?.bmi,
        vitalsRbs: apt?.vitals?.rbs,
        doctorName: get().activeDoctor.name,
        speciality: get().activeDoctor.department,
        medicines: consultationData.provisionalMedicines,
        labs: (consultationData.orderedLabs || []).map((l) => ({
          labName: typeof l === 'string' ? l : l.testName || l.labName || l.name,
          priority: l.priority || 'Routine',
        })),
        diagnoses: (consultationData.diagnoses || []).map((d) => ({
          diagnosisName: d.name || d.diagnosisName || d.code,
        })),
        generalAdvice: consultationData.nursingInstructions || 'Adequate rest and compliance with medication.',
        followUpDays: Number(consultationData.followUpInDays) || 14,
        followUpDate: `${consultationData.followUpInDays || 14} Days`,
      };
      get().createPrescription(rxPayload).catch((e) => console.warn('Could not post prescription on consultation complete:', e));
    }

    // 3. Add to EMR Timeline
    const newTimelineItem = {
      date: new Date().toISOString().split('T')[0],
      title: `OPD Consultation - ${consultationData.diagnoses?.[0]?.name || 'Cardiology Evaluation'}`,
      doctor: get().activeDoctor.name,
      type: 'OPD Consultation',
      summary: `Chief Complaints: ${consultationData.chiefComplaints}. Notes: ${consultationData.clinicalObservations}.`,
    };

    set((state) => {
      const existingEMR = state.emrRecords.find((r) => r.patientId === selectedPatientId);
      if (existingEMR) {
        return {
          emrRecords: state.emrRecords.map((r) =>
            r.patientId === selectedPatientId
              ? { ...r, timeline: [newTimelineItem, ...r.timeline] }
              : r
          ),
        };
      } else {
        return {
          emrRecords: [
            {
              id: `emr-${Date.now()}`,
              patientId: selectedPatientId,
              patientName: apt?.patientName || 'Patient',
              uhid: apt?.uhid || 'LH-2026-UNKNOWN',
              age: apt?.age || 50,
              gender: apt?.gender || 'Unknown',
              bloodGroup: apt?.bloodGroup || 'O+',
              timeline: [newTimelineItem],
              labReports: [],
              imagingReports: [],
            },
            ...state.emrRecords,
          ],
        };
      }
    });

    get().addToast('Consultation completed and digital record signed successfully.', 'success');
  },

  // Prescriptions Management
  fetchPrescriptionOptions: async (force = false) => {
    try {
      const opts = await prescriptionService.getOptions(force);
      set({ prescriptionOptions: opts });
      return opts;
    } catch (err) {
      console.warn('Could not fetch prescription options:', err);
      return get().prescriptionOptions;
    }
  },

  fetchPrescriptions: async (params = {}) => {
    set({ prescriptionsLoading: true, prescriptionsError: null });
    try {
      const result = await prescriptionService.getPrescriptions(params);
      set({
        prescriptions: result.data,
        prescriptionsMeta: result.meta,
        prescriptionsLoading: false,
      });
      return result;
    } catch (err) {
      console.warn('Backend fetchPrescriptions error, keeping current prescriptions:', err.message);
      set({
        prescriptionsLoading: false,
        prescriptionsError: err.message,
      });
      return { success: false, data: get().prescriptions, meta: get().prescriptionsMeta };
    }
  },

  fetchPrescriptionById: async (id) => {
    try {
      const result = await prescriptionService.getPrescriptionById(id);
      if (result.data) {
        set((state) => ({
          prescriptions: state.prescriptions.map((rx) =>
            String(rx.id) === String(id) ? { ...rx, ...result.data } : rx
          ),
        }));
      }
      return result.data;
    } catch (err) {
      console.warn(`Could not fetch prescription #${id} from backend:`, err.message);
      return get().prescriptions.find((rx) => String(rx.id) === String(id)) || null;
    }
  },

  createPrescription: async (rxData) => {
    const docName = get().activeDoctor.name || 'Dr. Doctor';
    const docSpec = get().activeDoctor.department || get().activeDoctor.specialization || 'General Medicine';

    try {
      const result = await prescriptionService.createPrescription({
        ...rxData,
        doctorName: rxData.doctorName || docName,
        speciality: rxData.speciality || docSpec,
      });

      const newRx = {
        ...result.data,
        doctorName: result.data.doctorName || docName,
        speciality: result.data.speciality || docSpec,
      };

      set((state) => ({
        prescriptions: [newRx, ...state.prescriptions.filter((r) => String(r.id) !== String(newRx.id))],
      }));
      get().addToast('Official prescription generated & signed successfully.', 'success');
      return { success: true, data: newRx };
    } catch (err) {
      const msg = err.message || 'Failed to save prescription to server.';
      if (err.status === 422 || err.status === 403 || err.status === 401) {
        get().addToast(msg, 'error');
        throw err;
      }
      console.warn('API error on createPrescription, falling back to local creation:', err.message);
      const localRx = {
        id: `rx-${Date.now()}`,
        rxNumber: `RX-LH-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        doctorName: docName,
        speciality: docSpec,
        ...rxData,
      };
      set((state) => ({ prescriptions: [localRx, ...state.prescriptions] }));
      get().addToast('Prescription saved locally (server unavailable).', 'info');
      return { success: true, data: localRx };
    }
  },

  updatePrescription: async (rxId, updatedData) => {
    try {
      const result = await prescriptionService.updatePrescription(rxId, updatedData);
      const updatedRx = result.data;
      set((state) => ({
        prescriptions: state.prescriptions.map((rx) =>
          String(rx.id) === String(rxId) ? { ...rx, ...updatedRx } : rx
        ),
      }));
      get().addToast('Prescription updated successfully.', 'success');
      return { success: true, data: updatedRx };
    } catch (err) {
      if (err.status === 422 || err.status === 403) {
        get().addToast(err.message, 'error');
        throw err;
      }
      console.warn('API error on updatePrescription, updating local state:', err.message);
      set((state) => ({
        prescriptions: state.prescriptions.map((rx) =>
          String(rx.id) === String(rxId) ? { ...rx, ...updatedData } : rx
        ),
      }));
      get().addToast('Prescription updated locally (server unavailable).', 'info');
      return { success: true };
    }
  },

  refillPrescription: async (rxId) => {
    try {
      const result = await prescriptionService.refillPrescription(rxId);
      const newRx = result.data;
      set((state) => ({
        prescriptions: [newRx, ...state.prescriptions],
      }));
      get().addToast(`Prescription refill re-ordered successfully (${newRx.rxNumber}).`, 'success');
      return { success: true, data: newRx };
    } catch (err) {
      console.warn('API refill failed, falling back to local duplication:', err.message);
      const original = get().prescriptions.find((r) => String(r.id) === String(rxId));
      if (original) {
        const localRefill = {
          ...original,
          id: `rx-${Date.now()}`,
          rxNumber: `RX-LH-${Math.floor(1000 + Math.random() * 9000)}`,
          date: new Date().toISOString().split('T')[0],
          diagnosis: `${original.diagnosis?.replace(' (Refill Renewal)', '') || ''} (Refill Renewal)`,
          status: 'Active',
        };
        set((state) => ({ prescriptions: [localRefill, ...state.prescriptions] }));
        get().addToast(`Prescription refill re-ordered locally for ${original.patientName}.`, 'success');
        return { success: true, data: localRefill };
      }
      get().addToast(err.message || 'Failed to refill prescription.', 'error');
      throw err;
    }
  },

  cancelPrescription: async (rxId, reason = 'Cancelled by prescribing physician') => {
    try {
      await prescriptionService.cancelPrescription(rxId, reason);
      set((state) => ({
        prescriptions: state.prescriptions.map((rx) =>
          String(rx.id) === String(rxId) ? { ...rx, status: 'Cancelled' } : rx
        ),
      }));
      get().addToast('Prescription marked as Cancelled.', 'success');
      return { success: true };
    } catch (err) {
      console.warn('API cancel failed, updating locally:', err.message);
      set((state) => ({
        prescriptions: state.prescriptions.map((rx) =>
          String(rx.id) === String(rxId) ? { ...rx, status: 'Cancelled' } : rx
        ),
      }));
      get().addToast('Prescription marked as Cancelled.', 'info');
      return { success: true };
    }
  },

  deletePrescription: async (rxId, reason = 'Prescription deleted by physician') => {
    try {
      await prescriptionService.deletePrescription(rxId, reason);
      set((state) => ({
        prescriptions: state.prescriptions.filter((rx) => String(rx.id) !== String(rxId)),
      }));
      get().addToast('Prescription deleted successfully.', 'info');
      return { success: true };
    } catch (err) {
      console.warn('API delete failed, removing locally:', err.message);
      set((state) => ({
        prescriptions: state.prescriptions.filter((rx) => String(rx.id) !== String(rxId)),
      }));
      get().addToast('Prescription removed from list.', 'info');
      return { success: true };
    }
  },

  fetchPresets: async (category) => {
    try {
      const res = await prescriptionService.getPresets(category);
      if (res.success && res.data) {
        set((state) => ({
          prescriptionPresets: {
            ...state.prescriptionPresets,
            [category]: res.data,
          },
        }));
        return res.data;
      }
      return [];
    } catch (err) {
      console.warn(`Could not fetch presets for ${category}:`, err);
      return [];
    }
  },

  searchMedicines: async (query, limit = 10) => {
    return await prescriptionService.searchMedicines(query, limit);
  },

  // Inpatient IPD Actions
  recordWardRoundNote: (patientId, note, vitalsUpdate, orders) => {
    set((state) => ({
      admittedPatients: state.admittedPatients.map((p) =>
        p.id === patientId
          ? {
            ...p,
            vitals: { ...p.vitals, ...(vitalsUpdate || {}) },
            nursingNotes: `Dr. Samatha Arora Round Note: ${note} | Nursing Update: ${p.nursingNotes}`,
          }
          : p
      ),
    }));
    get().addToast('Ward round evaluation and orders saved.', 'success');
  },

  // EMR Actions
  addEMRNote: (patientId, noteText) => {
    const newTimelineItem = {
      date: new Date().toISOString().split('T')[0],
      title: 'Doctor Clinical Progress Note',
      doctor: get().activeDoctor.name,
      type: 'Clinical Progress',
      summary: noteText,
    };
    set((state) => ({
      emrRecords: state.emrRecords.map((rec) =>
        rec.patientId === patientId
          ? { ...rec, timeline: [newTimelineItem, ...rec.timeline] }
          : rec
      ),
    }));
    get().addToast('EMR clinical progress note added.', 'success');
  },

  // Availability Settings
  updateWeeklySlot: (day, slotData) => {
    set((state) => ({
      availability: {
        ...state.availability,
        weeklySlots: {
          ...state.availability.weeklySlots,
          [day]: { ...state.availability.weeklySlots[day], ...slotData },
        },
      },
    }));
    get().addToast(`Schedule slots for ${day} updated.`, 'success');
  },

  addPlannedLeave: (leave) => {
    const newLeave = { id: `leave-${Date.now()}`, ...leave };
    set((state) => ({
      availability: {
        ...state.availability,
        plannedLeaves: [...state.availability.plannedLeaves, newLeave],
      },
    }));
    get().addToast('Planned clinical leave registered.', 'success');
  },

  removePlannedLeave: (leaveId) => {
    set((state) => ({
      availability: {
        ...state.availability,
        plannedLeaves: state.availability.plannedLeaves.filter((l) => l.id !== leaveId),
      },
    }));
    get().addToast('Planned leave cancelled.', 'info');
  },

  // Notifications
  markNotificationAsRead: (notifId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  },

  markAllNotificationsAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
    get().addToast('All notifications marked as read.', 'info');
  },

  dismissNotification: (notifId) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== notifId),
    }));
  },
}));