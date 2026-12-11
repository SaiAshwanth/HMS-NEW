import { createReduxModule } from '../../../redux/moduleState.js';
import {
  DEFAULT_DOCTOR,
  INITIAL_ADMITTED_PATIENTS,
  INITIAL_EMR_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AVAILABILITY,
  CLINICAL_STATS,
} from '../data/mockDoctorData';
import { clearInFlightRequests } from '../../../axios/axios.js';
import {
  doctorProfileService,
  extractDoctorApiError,
  convertTo24Hour,
  resolveDepartmentId,
  DEPARTMENT_ID_TO_NAME,
} from '../../../services/doctorProfileService.js';
import { doctorAvailabilityService } from '../../../services/doctorAvailabilityService.js';
import { authService } from '../../../features/auth/services/authService.js';
import doctorService, {
  formatDateToDDMMYYYY,
  formatDDMMYYYYToISO,
} from '../services/doctorService';
import prescriptionService, {
  DEFAULT_PRESCRIPTION_OPTIONS,
  resolvePrescriptionCategory,
  generateIdempotencyKey,
} from '../../../services/prescriptionService';

export const EMPTY_CONSULTATION = {
  patientId: '',
  patientName: '',
  uhid: '',
  age: 35,
  gender: 'Male',
  phone: '',
  bloodGroup: 'O+',
  tokenNumber: '',
  appointmentId: null,
  chiefComplaints: '',
  clinicalObservations: '',
  diagnoses: [],
  orderedLabs: [],
  orderedLabPriority: 'Routine',
  orderedLabInstructions: 'Collect blood sample',
  provisionalMedicines: [],
  nursingInstructions: '',
  followUpInDays: 14,
  vitals: null,
  allergies: ['NKDA (No known drug allergies)'],
  chronicConditions: [],
  rxNumber: null,
  prescriptionId: null,
  idempotencyKey: null,
};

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
  departmentId: 7,
  DepartmentId: 7,
  departmentID: 7,
  departmentName: 'General Medicine',
  DepartmentName: 'General Medicine',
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
  const rawDeptId = raw.DepartmentId ?? raw.departmentId ?? raw.departmentID ?? raw.DepartmentID ?? null;
  const deptNum = rawDeptId !== null && rawDeptId !== undefined && !isNaN(Number(rawDeptId)) ? Number(rawDeptId) : null;
  const rawDeptName = raw.DepartmentName || raw.departmentName || raw.Department || raw.department || '';
  const specialization = raw.specialization ?? raw.Specialization ?? raw.specialty ?? rawDeptName ?? 'General Medicine';
  const resolvedDeptId = deptNum !== null ? deptNum : resolveDepartmentId(specialization || rawDeptName, 7);
  const resolvedDeptName = rawDeptName || DEPARTMENT_ID_TO_NAME[resolvedDeptId] || specialization || 'General Medicine';

  const experience = Number(raw.yearsOfExperience ?? raw.YearsOfExperience ?? raw.experience ?? raw.Experience ?? 0);
  const rawFee = Number(raw.ConsultationFee ?? raw.consultationFee ?? 700);
  const consultationFee = rawFee === 1000 ? 700 : (Number.isFinite(rawFee) && rawFee > 0 ? rawFee : 700);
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
    } catch { }
  }

  return {
    ...EMPTY_DOCTOR,
    id: String(doctorId),
    DoctorId: String(doctorId),
    doctorId: String(doctorId),
    UserId: userId ? String(userId) : null,
    userId: userId ? String(userId) : null,
    departmentId: resolvedDeptId,
    DepartmentId: resolvedDeptId,
    departmentID: resolvedDeptId,
    departmentName: resolvedDeptName,
    DepartmentName: resolvedDeptName,
    department: resolvedDeptName,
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
    title: `Senior Consultant - ${specialization || resolvedDeptName}`,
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

export const useDoctorStore = createReduxModule('doctor',
  () => ({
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
    } catch { }
    return DEFAULT_DOCTOR;
  })(),
    doctorStatus: EMPTY_DOCTOR.status,
    loadingProfile: false,
    profileError: null,
    activeTab: 'dashboard',
    selectedPatientId: '',
    isNotificationDrawerOpen: false,
    searchQuery: '',
    isEmergencyModalOpen: false,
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
    appointments: [],
    appointmentsByDate: {},
    loadingAppointments: false,
    appointmentsError: null,
    selectedAppointmentDate: formatDDMMYYYYToISO(formatDateToDDMMYYYY(new Date())),
    doctorAvailability: [],
    todaySlots: [],
    loadingSlots: false,
    admittedPatients: INITIAL_ADMITTED_PATIENTS,
    prescriptions: [],
    prescriptionsLoading: false,
    prescriptionsError: null,
    prescriptionsMeta: null,
    prescriptionOptions: DEFAULT_PRESCRIPTION_OPTIONS,
    prescriptionPresets: {},
    emrRecords: INITIAL_EMR_RECORDS,
    notifications: INITIAL_NOTIFICATIONS,
    availability: INITIAL_AVAILABILITY,
    clinicalStats: CLINICAL_STATS,
    toasts: [],
    activeConsultation: { ...EMPTY_CONSULTATION },
  }),
  {
  setDoctorStatus: (set, get) => ((status) => set({ doctorStatus: status })),
  fetchProfile: (set, get) => (async () => {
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
        } catch { }
        return normalized;
      }
      return null;
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Unable to load doctor profile from backend.');
      console.warn('Backend GET /doctor-profile returned error:', parsed.message);

      let fallbackDoc = { ...EMPTY_DOCTOR };
      try {
        const storedDoc = JSON.parse(sessionStorage.getItem('doctorUser') || '{}');
        const storedAuth = JSON.parse(sessionStorage.getItem('authUser') || '{}');
        const u = storedDoc?.username || storedDoc?.name ? storedDoc : storedAuth;
        const current = get().activeDoctor;
        const base = current && current.name && current.name !== 'Doctor' ? current : { ...EMPTY_DOCTOR };

        fallbackDoc = {
          ...base,
          ...(u?.name ? { name: u.name } : {}),
          ...(u?.Username ? { name: `Dr. ${u.Username}` } : {}),
          ...(u?.Email || u?.email ? { email: u.Email || u.email } : {}),
          ...(u?.username || u?.Username ? { username: u.username || u.Username } : {}),
        };
      } catch { }

      set({
        activeDoctor: fallbackDoc,
        doctorStatus: fallbackDoc.dutyStatus || fallbackDoc.status || 'On Duty',
        profileError: parsed,
      });

      return fallbackDoc;
    } finally {
      set({ loadingProfile: false });
    }
  }),
  updateDoctorProfile: (set, get) => (async (updates) => {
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

    const rawDeptId = merged.departmentId ?? merged.DepartmentId ?? merged.departmentID ?? null;
    const resolvedDeptId =
      rawDeptId !== null && rawDeptId !== undefined && !isNaN(Number(rawDeptId))
        ? Number(rawDeptId)
        : resolveDepartmentId(merged.specialization || merged.specialty || merged.department, 7);

    const payload = {
      firstName: String(fName || '').trim(),
      lastName: lName ? String(lName).trim() : null,
      gender: merged.gender || 'Male',
      departmentId: Number(resolvedDeptId) || 7,
      specialization: String(merged.specialization || merged.specialty || DEPARTMENT_ID_TO_NAME[resolvedDeptId] || 'General Medicine').trim(),
      yearsOfExperience: Number(merged.yearsOfExperience ?? merged.experience ?? 0),
      qualificationDegree: String(merged.qualificationDegree || merged.qualification || 'MBBS').trim(),
      phone: String(merged.phone || '').replace(/^\+91\s*/, '').replace(/\D/g, '').slice(-10),
      email: String(merged.email || '').trim().toLowerCase(),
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
      const fresh = await get().fetchProfile();
      return fresh;
    } catch (err) {
      const parsed = extractDoctorApiError(err, 'Failed to update profile on backend.');
      get().addToast(`Profile update failed: ${parsed.message}`, 'error');
      throw parsed;
    }
  }),
  login: (set, get) => (async (usernameOrEmail, password, options = {}) => {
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
        const profile = await get().fetchProfile();
        const docId = profile?.DoctorId || profile?.doctorId || profile?.id;
        if (docId) {
          get().fetchTodaySlots(docId).catch(() => { });
          get().fetchDoctorAvailability(docId).catch(() => { });
        }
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
      get().fetchPrescriptionOptions().catch(() => { });
      get().fetchAppointments().catch(() => { });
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
  }),
  logout: (set, get) => (() => {
    clearInFlightRequests();
    sessionStorage.removeItem('doctorToken');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('authUser');
    sessionStorage.removeItem('doctorUser');
    sessionStorage.clear();
    set({
      isAuthenticated: false,
      activeTab: 'dashboard',
      activeDoctor: EMPTY_DOCTOR,
      doctorStatus: EMPTY_DOCTOR.status,
      selectedPatientId: '',
      appointments: [],
      appointmentsByDate: {},
      prescriptions: [],
      prescriptionsMeta: null,
      prescriptionPresets: {},
      doctorAvailability: [],
      todaySlots: [],
      activeConsultation: { ...EMPTY_CONSULTATION },
    });
    get().addToast('Signed out of Doctor Portal successfully.', 'info');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
      window.dispatchEvent(new Event('storage'));
    }
  }),
  resetPassword: (set, get) => ((email) => {
    get().addToast(`Password reset link sent to ${email}`, 'success');
    return { success: true };
  }),
  setActiveTab: (set, get) => ((tab) => set({ activeTab: tab })),
  setSelectedPatientId: (set, get) => ((patientId) => set({ selectedPatientId: patientId })),
  toggleNotificationDrawer: (set, get) => (() => set((state) => ({ isNotificationDrawerOpen: !state.isNotificationDrawerOpen }))),
  setNotificationDrawerOpen: (set, get) => ((open) => set({ isNotificationDrawerOpen: open })),
  setSearchQuery: (set, get) => ((query) => set({ searchQuery: query })),
  openEmergencyModal: (set, get) => (() => set({ isEmergencyModalOpen: true })),
  closeEmergencyModal: (set, get) => (() => set({ isEmergencyModalOpen: false })),
  attendEmergencyCase: (set, get) => (() => {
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
  }),
  callWaitingPatient: (set, get) => ((patientId) => {
    const appts = get().appointments || [];
    const targetApt = appts.find(
      (a) => String(a.patientId) === String(patientId) || String(a.id) === String(patientId)
    );
    get().startConsultationForPatient(patientId, targetApt || null);
    get().addToast('Patient called into OPD Consultation Room.', 'info');
  }),
  notifyOpdDelay: (set, get) => ((minutes = 15) => {
    get().addToast(
      `OPD Nursing Station broadcasted: Doctor attending critical emergency. Expect ${minutes}-minute delay for waiting queue.`,
      'info'
    );
  }),
  fetchDoctorAvailability: (set, get) => (async (doctorIdOverride = null) => {
    const docId =
      doctorIdOverride ||
      get().activeDoctor?.DoctorId ||
      get().activeDoctor?.doctorId ||
      get().activeDoctor?.id;
    const numId = Number(docId);
    if (!Number.isFinite(numId) || numId <= 0) return [];
    try {
      const list = await doctorAvailabilityService.getDoctorAvailability(numId);
      set({ doctorAvailability: Array.isArray(list) ? list : [] });
      return list;
    } catch (err) {
      console.warn('Could not fetch doctor availability:', err?.message);
      return [];
    }
  }),
  fetchTodaySlots: (set, get) => (async (doctorIdOverride = null, dateIso = null) => {
    const docId =
      doctorIdOverride ||
      get().activeDoctor?.DoctorId ||
      get().activeDoctor?.doctorId ||
      get().activeDoctor?.id;
    const numId = Number(docId);
    if (!Number.isFinite(numId) || numId <= 0) return [];
    const targetIso = dateIso || formatDDMMYYYYToISO(formatDateToDDMMYYYY(new Date()));
    set({ loadingSlots: true });
    try {
      const slots = await doctorAvailabilityService.getDoctorSlots(numId, targetIso);
      set({ todaySlots: Array.isArray(slots) ? slots : [], loadingSlots: false });
      return slots;
    } catch (err) {
      // 404 = Doctor is not available on selected date
      set({ todaySlots: [], loadingSlots: false });
      return [];
    }
  }),
  fetchAppointments: (set, get) => (async (dateInput = null) => {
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

        set((state) => ({
          appointments: dayOnlyAppointments,
          appointmentsByDate: {
            ...state.appointmentsByDate,
            [isoDate]: dayOnlyAppointments,
          },
          loadingAppointments: false,
          appointmentsError: null,
          selectedAppointmentDate: isoDate,
        }));
        return dayOnlyAppointments;
      }
      set((state) => ({
        appointments: [],
        appointmentsByDate: { ...state.appointmentsByDate, [isoDate]: [] },
        loadingAppointments: false,
        selectedAppointmentDate: isoDate,
      }));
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
  }),
  fetchAppointmentsForDates: (set, get) => (async (dateList = []) => {
    if (!Array.isArray(dateList) || dateList.length === 0) return {};
    const resultsMap = {};
    const settled = await Promise.allSettled(
      dateList.map(async (d) => {
        const ddmmyyyy = formatDateToDDMMYYYY(d);
        const isoDate = formatDDMMYYYYToISO(ddmmyyyy);
        const res = await doctorService.getDoctorAppointments(ddmmyyyy);
        const list =
          res && res.success && Array.isArray(res.appointments)
            ? res.appointments.filter(
              (apt) =>
                apt &&
                (apt.appointmentDate === isoDate ||
                  apt.appointmentDate === ddmmyyyy ||
                  apt.rawDate === ddmmyyyy ||
                  !apt.appointmentDate)
            )
            : [];
        return { isoDate, list };
      })
    );
    settled.forEach((item) => {
      if (item.status === 'fulfilled' && item.value) {
        resultsMap[item.value.isoDate] = item.value.list;
      }
    });
    set((state) => ({
      appointmentsByDate: {
        ...state.appointmentsByDate,
        ...resultsMap,
      },
    }));
    return resultsMap;
  }),
  addToast: (set, get) => ((message, type = 'info') => {
    const id = 'toast-' + Date.now() + Math.random().toString(36).substr(2, 4);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  }),
  removeToast: (set, get) => ((id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  }),
  updateAppointmentStatus: (set, get) => (async (aptId, newStatus) => {
    const prevAppointments = get().appointments;
    const prevByDate = get().appointmentsByDate;
    const prevActiveConsultation = get().activeConsultation;

    const mapApt = (apt) =>
      String(apt.id) === String(aptId) || String(apt.appointmentId) === String(aptId)
        ? { ...apt, status: newStatus }
        : apt;

    set((state) => {
      const updatedByDate = {};
      Object.entries(state.appointmentsByDate || {}).forEach(([k, list]) => {
        updatedByDate[k] = Array.isArray(list) ? list.map(mapApt) : list;
      });
      const matchesActive =
        state.activeConsultation?.appointmentId &&
        String(state.activeConsultation.appointmentId) === String(aptId);
      return {
        appointments: state.appointments.map(mapApt),
        appointmentsByDate: updatedByDate,
        activeConsultation: matchesActive
          ? { ...state.activeConsultation, status: newStatus }
          : state.activeConsultation,
      };
    });

    try {
      const res = await doctorService.updateAppointmentStatus(aptId, newStatus);
      const resolvedStatus = res?.data?.Status || res?.data?.status || newStatus;
      const updatedAt = res?.data?.UpdatedAt || res?.data?.updatedAt;

      const mapConfirmed = (apt) =>
        String(apt.id) === String(aptId) || String(apt.appointmentId) === String(aptId)
          ? { ...apt, status: resolvedStatus, ...(updatedAt ? { updatedAt } : {}) }
          : apt;

      set((state) => {
        const updatedByDate = {};
        Object.entries(state.appointmentsByDate || {}).forEach(([k, list]) => {
          updatedByDate[k] = Array.isArray(list) ? list.map(mapConfirmed) : list;
        });
        const matchesActive =
          state.activeConsultation?.appointmentId &&
          String(state.activeConsultation.appointmentId) === String(aptId);
        return {
          appointments: state.appointments.map(mapConfirmed),
          appointmentsByDate: updatedByDate,
          activeConsultation: matchesActive
            ? { ...state.activeConsultation, status: resolvedStatus }
            : state.activeConsultation,
        };
      });

      get().addToast(res?.message || `Appointment updated to ${resolvedStatus}`, 'success');
      return res;
    } catch (err) {
      set({
        appointments: prevAppointments,
        appointmentsByDate: prevByDate,
        activeConsultation: prevActiveConsultation,
      });
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        `Failed to update appointment status to ${newStatus}.`;
      get().addToast(msg, 'error');
      throw err;
    }
  }),
  rescheduleAppointment: (set, get) => (async (aptId, newDate, newTimeSlot) => {
    const prevAppointments = get().appointments;
    const prevByDate = get().appointmentsByDate;
    const mapApt = (apt) =>
      String(apt.id) === String(aptId) || String(apt.appointmentId) === String(aptId)
        ? {
          ...apt,
          appointmentDate: newDate,
          appointmentTime: newTimeSlot.split(' - ')[0],
          slotTime: newTimeSlot,
          status: 'Rescheduled',
        }
        : apt;

    set((state) => {
      const updatedByDate = {};
      Object.entries(state.appointmentsByDate || {}).forEach(([k, list]) => {
        updatedByDate[k] = Array.isArray(list) ? list.map(mapApt) : list;
      });
      return {
        appointments: state.appointments.map(mapApt),
        appointmentsByDate: updatedByDate,
      };
    });
    try {
      await doctorService.updateAppointmentStatus(aptId, 'Rescheduled');
      get().addToast(`Appointment successfully rescheduled to ${newDate} (${newTimeSlot})`, 'success');
      return true;
    } catch (e) {
      set({ appointments: prevAppointments, appointmentsByDate: prevByDate });
      const msg = e?.response?.data?.message || e?.message || 'Failed to reschedule appointment.';
      get().addToast(msg, 'error');
      throw e;
    }
  }),
  cancelAppointment: (set, get) => (async (aptId, reason) => {
    const prevAppointments = get().appointments;
    const prevByDate = get().appointmentsByDate;
    const mapApt = (apt) =>
      String(apt.id) === String(aptId) || String(apt.appointmentId) === String(aptId)
        ? { ...apt, status: 'Cancelled', cancellationReason: reason }
        : apt;

    set((state) => {
      const updatedByDate = {};
      Object.entries(state.appointmentsByDate || {}).forEach(([k, list]) => {
        updatedByDate[k] = Array.isArray(list) ? list.map(mapApt) : list;
      });
      return {
        appointments: state.appointments.map(mapApt),
        appointmentsByDate: updatedByDate,
      };
    });
    try {
      await doctorService.updateAppointmentStatus(aptId, 'Cancelled');
      get().addToast('Appointment has been cancelled', 'info');
      return true;
    } catch (e) {
      set({ appointments: prevAppointments, appointmentsByDate: prevByDate });
      const msg = e?.response?.data?.message || e?.message || 'Failed to cancel appointment.';
      get().addToast(msg, 'error');
      throw e;
    }
  }),
  startConsultationForPatient: (set, get) => ((patientId, appointmentData = null, options = {}) => {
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
    const resolvedPatientId = source.patientId || patientId || '';
    const rawAllergies = source.allergies ?? source.Allergies;
    const safeAllergies = Array.isArray(rawAllergies)
      ? rawAllergies
      : typeof rawAllergies === 'string' && rawAllergies.trim()
        ? [rawAllergies.trim()]
        : ['NKDA (No known drug allergies)'];

    set({
      selectedPatientId: resolvedPatientId,
      activeTab: options.keepTab ? get().activeTab : 'consultation',
      activeConsultation: {
        ...EMPTY_CONSULTATION,
        ...source,
        patientId: resolvedPatientId,
        patientName: source.patientName || 'Patient',
        uhid: source.uhid || '',
        age: source.age ?? 35,
        gender: source.gender || 'Male',
        phone: source.phone || '',
        bloodGroup: source.bloodGroup || 'O+',
        tokenNumber: source.tokenNumber || 'TK-01',
        chiefComplaints: source.chiefComplaints || source.Reason || '',
        clinicalObservations: '',
        diagnoses: [],
        orderedLabs: [],
        orderedLabPriority: 'Routine',
        orderedLabInstructions: 'Collect blood sample',
        provisionalMedicines: [],
        nursingInstructions: '',
        followUpInDays: 14,
        vitals: source.vitals || null,
        appointmentId: source.id || source.appointmentId || null,
        status: source.status || 'Scheduled',
        allergies: safeAllergies,
        chronicConditions: Array.isArray(source.chronicConditions) ? source.chronicConditions : [],
        rxNumber: null,
        prescriptionId: null,
        idempotencyKey: generateIdempotencyKey(),
      },
    });

    const numericAptId = Number(apt?.appointmentId || apt?.id);
    const canStartConsult = ['Scheduled', 'Booked', 'Rescheduled', 'Confirmed', 'Waiting'].includes(
      apt?.status
    );
    if (
      !options.autoSelectOnly &&
      apt &&
      Number.isInteger(numericAptId) &&
      numericAptId > 0 &&
      canStartConsult
    ) {
      get().updateAppointmentStatus(numericAptId, 'In Consultation').catch(() => { });
    }
  }),
  updateConsultationDraft: (set, get) => ((fields) => {
    set((state) => ({
      activeConsultation: { ...state.activeConsultation, ...fields },
    }));
  }),
  completeConsultation: (set, get) => (async (consultationData) => {
    const { selectedPatientId, appointments, activeConsultation, activeDoctor, prescriptionOptions } = get();
    const apt =
      appointments.find(
        (a) =>
          String(a.patientId) === String(selectedPatientId) ||
          String(a.id) === String(selectedPatientId) ||
          String(a.appointmentId) === String(selectedPatientId) ||
          (activeConsultation?.appointmentId && String(a.id) === String(activeConsultation.appointmentId))
      ) ||
      (activeConsultation?.patientName ? activeConsultation : null);

    const hasMedicines =
      Array.isArray(consultationData.provisionalMedicines) &&
      consultationData.provisionalMedicines.length > 0;
    const hasLabs =
      Array.isArray(consultationData.orderedLabs) &&
      consultationData.orderedLabs.length > 0;

    // 0. Validate every medicine has a real database MedicineId BEFORE mutating appointment status
    if (hasMedicines) {
      const invalidMed = consultationData.provisionalMedicines.find((m) => {
        const medId = Number(m.MedicineId ?? m.medicineId ?? m.id);
        return !Number.isInteger(medId) || medId <= 0;
      });
      if (invalidMed) {
        const err = new Error(
          `Medicine "${invalidMed.drugName || invalidMed.name || 'Item'}" is missing a database MedicineId. Please pick it from the live medicine search.`
        );
        err.status = 422;
        throw err;
      }
    }

    // 1. Ensure appointment is in "In Consultation" before saving prescription & completing
    // Allowed moves: Scheduled/Booked/Rescheduled -> In Consultation -> Completed
    const rawAptId = apt?.appointmentId || apt?.id;
    const numericAptId = Number(rawAptId);
    const hasValidAptId = Number.isInteger(numericAptId) && numericAptId > 0;
    const currentStatus = apt?.status || activeConsultation?.status;
    if (
      hasValidAptId &&
      ['Scheduled', 'Booked', 'Rescheduled', 'Confirmed', 'Waiting'].includes(currentStatus)
    ) {
      await get().updateAppointmentStatus(numericAptId, 'In Consultation');
    }

    // 2. Generate Prescription if medicines or lab orders were added
    // Note: Saving a prescription does not change the appointment status.
    let createdRx = null;
    if (hasMedicines || hasLabs) {
      const resolvedCategory = resolvePrescriptionCategory(
        activeDoctor?.department || activeDoctor?.specialization,
        prescriptionOptions?.categories
      );

      const rawPatientId = apt?.patientId || selectedPatientId;
      const numericPatientId = Number(rawPatientId);
      const validPatientId = Number.isInteger(numericPatientId) && numericPatientId > 0 ? numericPatientId : undefined;

      const mergedVitals = {
        ...(apt?.vitals || {}),
        ...(activeConsultation?.vitals || {}),
      };

      const defaultLabPriority =
        consultationData.orderedLabPriority || activeConsultation?.orderedLabPriority || 'Routine';
      const defaultLabInstructions =
        consultationData.orderedLabInstructions || activeConsultation?.orderedLabInstructions || 'Collect blood sample';

      const rxPayload = {
        patientId: validPatientId,
        patientName: apt?.patientName || activeConsultation?.patientName || 'Consultation Patient',
        appointmentId: hasValidAptId ? numericAptId : undefined,
        uhid: apt?.uhid || activeConsultation?.uhid || undefined,
        age: apt?.age || activeConsultation?.age || 45,
        gender: apt?.gender || activeConsultation?.gender || 'Male',
        phone: apt?.phone || activeConsultation?.phone || '',
        category: resolvedCategory,
        priority: 'Normal',
        diagnosis:
          consultationData.diagnoses?.map((d) => d.name || d.diagnosisName || d.diagnosis).join(', ') ||
          'General OPD Clinical Review',
        chiefComplaints: consultationData.chiefComplaints || '',
        clinicalObservations: consultationData.clinicalObservations || '',
        vitalsBp: mergedVitals.bp,
        vitalsPulse: mergedVitals.pulse,
        vitalsSpo2: mergedVitals.spo2,
        vitalsTemp: mergedVitals.temp,
        vitalsWeight: mergedVitals.weight,
        vitalsHeight: mergedVitals.height,
        vitalsBmi: mergedVitals.bmi,
        vitalsRbs: mergedVitals.rbs,
        doctorName: activeDoctor?.name,
        speciality: activeDoctor?.department || activeDoctor?.specialization,
        medicines: consultationData.provisionalMedicines || [],
        labs: (consultationData.orderedLabs || []).map((l) => ({
          diagnosisLab: typeof l === 'string' ? l : l.diagnosisLab || l.testName || l.labName || l.name,
          priority: (typeof l === 'object' && l.priority) ? l.priority : defaultLabPriority,
          testCode: (typeof l === 'object' && (l.testCode || l.code)) ? (l.testCode || l.code) : '',
          instructions: (typeof l === 'object' && l.instructions) ? l.instructions : defaultLabInstructions,
        })),
        diagnoses: (consultationData.diagnoses || []).map((d) => ({
          icdCode: d.code || d.icdCode || '',
          diagnosis: d.name || d.diagnosisName || d.diagnosis || d.code,
        })),
        generalAdvice:
          consultationData.nursingInstructions || 'Adequate rest and compliance with medication.',
        followUpDays: Number(consultationData.followUpInDays) || 0,
        followUpDate: consultationData.followUpInDays
          ? `${consultationData.followUpInDays} Days`
          : 'SOS Only',
        overrideAllergyWarning: Boolean(consultationData.overrideAllergyWarning),
      };
      const idemKey = consultationData.overrideAllergyWarning
        ? generateIdempotencyKey()
        : (consultationData.idempotencyKey || activeConsultation?.idempotencyKey || generateIdempotencyKey());

      const rxResult = await get().createPrescription(rxPayload, idemKey);
      createdRx = rxResult?.data || null;
      if (createdRx) {
        set((state) => ({
          activeConsultation: {
            ...state.activeConsultation,
            rxNumber: createdRx.rxNumber || null,
            prescriptionId: createdRx.id || null,
            idempotencyKey: generateIdempotencyKey(),
          },
        }));
      }
    }

    // 3. Complete Consult (PATCH /doctor-appointments/:id/status -> "Completed")
    const latestApt =
      get().appointments.find((a) => Number(a.appointmentId || a.id) === numericAptId) || apt;
    const latestStatus = latestApt?.status || get().activeConsultation?.status;
    if (
      hasValidAptId &&
      !['Completed', 'Cancelled', 'NoShow'].includes(latestStatus)
    ) {
      await get().updateAppointmentStatus(numericAptId, 'Completed');
    }

    // 4. Add to EMR Timeline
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
  }),
  fetchPrescriptionOptions: (set, get) => (async (force = false) => {
    try {
      const opts = await prescriptionService.getOptions(force);
      set({ prescriptionOptions: opts });
      return opts;
    } catch (err) {
      console.warn('Could not fetch prescription options:', err);
      return get().prescriptionOptions;
    }
  }),
  fetchPrescriptions: (set, get) => (async (params = {}) => {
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
  }),
  fetchPrescriptionById: (set, get) => (async (id) => {
    try {
      const result = await prescriptionService?.getPrescriptionById(id);
      if (result?.data) {
        set((state) => ({
          prescriptions: state?.prescriptions?.map((rx) =>
            String(rx?.id) === String(id) ? { ...rx, ...result?.data } : rx
          ),
        }));
      }
      return result.data;
    } catch (err) {
      console.warn(`Could not fetch prescription #${id} from backend:`, err.message);
      return get().prescriptions.find((rx) => String(rx.id) === String(id)) || null;
    }
  }),
  fetchPatientPrescriptionHistory: (set, get) => (async (patientId, params = {}) => {
    return await prescriptionService.getPatientPrescriptionHistory(patientId, params);
  }),
  createPrescription: (set, get) => (async (rxData, customIdempotencyKey = null) => {
    const docName = get().activeDoctor.name || 'Dr. Doctor';
    const docSpec = get().activeDoctor.department || get().activeDoctor.specialization || 'General Medicine';

    try {
      const result = await prescriptionService.createPrescription(
        {
          ...rxData,
          doctorName: rxData.doctorName || docName,
          speciality: rxData.speciality || docSpec,
        },
        customIdempotencyKey
      );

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
      if (!err.allergyWarning) {
        get().addToast(msg, 'error');
      }
      throw err;
    }
  }),
  updatePrescription: (set, get) => (async (rxId, updatedData) => {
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
      get().addToast(err.message || 'Failed to update prescription.', 'error');
      throw err;
    }
  }),
  refillPrescription: (set, get) => (async (rxId) => {
    try {
      const result = await prescriptionService.refillPrescription(rxId);
      const newRx = result.data;
      set((state) => ({
        prescriptions: [newRx, ...state.prescriptions],
      }));
      get().addToast(`Prescription refill re-ordered successfully (${newRx.rxNumber}).`, 'success');
      return { success: true, data: newRx };
    } catch (err) {
      get().addToast(err.message || 'Failed to refill prescription.', 'error');
      throw err;
    }
  }),
  cancelPrescription: (set, get) => (async (rxId, reason = 'Cancelled by prescribing physician') => {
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
      get().addToast(err.message || 'Failed to cancel prescription.', 'error');
      throw err;
    }
  }),
  deletePrescription: (set, get) => (async (rxId, reason = 'Prescription deleted by physician') => {
    try {
      await prescriptionService.deletePrescription(rxId, reason);
      set((state) => ({
        prescriptions: state.prescriptions.filter((rx) => String(rx.id) !== String(rxId)),
      }));
      get().addToast('Prescription deleted successfully.', 'info');
      return { success: true };
    } catch (err) {
      get().addToast(err.message || 'Failed to delete prescription.', 'error');
      throw err;
    }
  }),
  fetchPresets: (set, get) => (async (category) => {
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
  }),
  searchMedicines: (set, get) => (async (query, limit = 15, options = {}) => {
    return await prescriptionService.searchMedicines(query, limit, options);
  }),
  recordWardRoundNote: (set, get) => ((patientId, note, vitalsUpdate, orders) => {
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
  }),
  addEMRNote: (set, get) => ((patientId, noteText) => {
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
  }),
  updateWeeklySlot: (set, get) => ((day, slotData) => {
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
  }),
  addPlannedLeave: (set, get) => ((leave) => {
    const newLeave = { id: `leave-${Date.now()}`, ...leave };
    set((state) => ({
      availability: {
        ...state.availability,
        plannedLeaves: [...state.availability.plannedLeaves, newLeave],
      },
    }));
    get().addToast('Planned clinical leave registered.', 'success');
  }),
  removePlannedLeave: (set, get) => ((leaveId) => {
    set((state) => ({
      availability: {
        ...state.availability,
        plannedLeaves: state.availability.plannedLeaves.filter((l) => l.id !== leaveId),
      },
    }));
    get().addToast('Planned leave cancelled.', 'info');
  }),
  markNotificationAsRead: (set, get) => ((notifId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  }),
  markAllNotificationsAsRead: (set, get) => (() => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
    get().addToast('All notifications marked as read.', 'info');
  }),
  dismissNotification: (set, get) => ((notifId) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== notifId),
    }));
  }),
  }
);