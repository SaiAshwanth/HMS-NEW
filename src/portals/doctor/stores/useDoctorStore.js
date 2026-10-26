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
import { doctorService } from '../services/doctorService';

const hasToken = doctorService.hasDoctorToken();

export const useDoctorStore = create((set, get) => ({
  // Authentication State
  isAuthenticated: hasToken,
  activeDoctor: DEFAULT_DOCTOR,
  doctorStatus: DEFAULT_DOCTOR.status || 'Available (OPD)',
  isLoadingProfile: false,
  isUpdatingProfile: false,
  profileError: null,
  validationErrors: [],

  setDoctorStatus: async (status) => {
    set((state) => ({
      doctorStatus: status,
      activeDoctor: { ...state.activeDoctor, status, dutyStatus: status },
    }));

    // If authenticated, sync duty status to backend API
    if (doctorService.hasDoctorToken()) {
      try {
        await doctorService.updateProfile({
          ...get().activeDoctor,
          dutyStatus: status,
        });
      } catch (err) {
        console.warn('Duty status API sync error:', err.message);
      }
    }
  },

  fetchProfile: async () => {
    if (!doctorService.hasDoctorToken()) return;
    set({ isLoadingProfile: true, profileError: null });
    try {
      const res = await doctorService.getProfile();
      if (res && res.data) {
        set((state) => ({
          activeDoctor: {
            ...state.activeDoctor,
            ...res.data,
            name: res.data.name || state.activeDoctor.name,
            department: res.data.specialization || state.activeDoctor.department,
            status: res.data.dutyStatus || state.activeDoctor.status,
            avatar: state.activeDoctor.avatar || '/assets/doctor-profile.png',
          },
          doctorStatus: res.data.dutyStatus || state.doctorStatus,
          isLoadingProfile: false,
        }));
        return res.data;
      }
    } catch (err) {
      console.warn('Backend fetch profile notice:', err.message);
      set({ isLoadingProfile: false, profileError: err.message });
    }
  },

  updateDoctorProfile: async (updates) => {
    set({ isUpdatingProfile: true, validationErrors: [] });
    try {
      const res = await doctorService.updateProfile(updates);
      const updatedData = res.data || updates;
      const fullName = (updatedData.name || `${updatedData.firstName || ''} ${updatedData.lastName || ''}`).trim();

      set((state) => ({
        activeDoctor: {
          ...state.activeDoctor,
          ...updatedData,
          name: fullName || state.activeDoctor.name,
          department: updatedData.specialization || state.activeDoctor.department,
          status: updatedData.dutyStatus || state.activeDoctor.status,
        },
        doctorStatus: updatedData.dutyStatus || state.doctorStatus,
        isUpdatingProfile: false,
      }));

      get().addToast('Doctor profile and clinical credentials updated.', 'success');
      return { success: true, data: updatedData };
    } catch (err) {
      set({ isUpdatingProfile: false });
      if (err.errors) {
        set({ validationErrors: err.errors });
      }
      get().addToast(err.message || 'Failed to update doctor profile.', 'error');
      throw err;
    }
  },

  login: async (usernameOrEmail, password, options = {}) => {
    // 1. Quick demo / custom doctor bypass
    if (options.isDemo) {
      sessionStorage.setItem('doctorToken', 'demo-doctor-token');
      sessionStorage.setItem('authToken', 'demo-doctor-token');
      const docToSet = options.doctorData
        ? {
            ...DEFAULT_DOCTOR,
            ...options.doctorData,
            name: options.doctorData.name || DEFAULT_DOCTOR.name,
            specialization: options.doctorData.speciality || options.doctorData.specialization || DEFAULT_DOCTOR.specialization,
            department: options.doctorData.speciality || options.doctorData.department || DEFAULT_DOCTOR.department,
            avatar: options.doctorData.image || options.doctorData.avatar || DEFAULT_DOCTOR.avatar,
            dutyStatus: options.doctorData.dutyStatus || options.doctorData.status || 'On Duty',
            status: options.doctorData.status || options.doctorData.dutyStatus || 'Available (OPD)',
          }
        : DEFAULT_DOCTOR;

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
      const res = await doctorService.login(usernameOrEmail, password);
      set({ isAuthenticated: true });
      get().addToast(`Welcome back, ${res.user?.name || res.user?.username || 'Doctor'}. Clinical workstation loaded.`, 'success');

      // Attempt to load profile from backend
      try {
        await get().fetchProfile();
      } catch (profErr) {
        console.warn('Post-login profile fetch error:', profErr.message);
      }

      return { success: true };
    } catch (error) {
      // If network is offline and fallback is permitted
      if (options.allowFallbackOnNetworkError && (error.message.includes('connect') || error.message.includes('Network Error'))) {
        sessionStorage.setItem('doctorToken', 'demo-doctor-token');
        sessionStorage.setItem('authToken', 'demo-doctor-token');
        const fallbackDoc = options.doctorData
          ? {
              ...DEFAULT_DOCTOR,
              ...options.doctorData,
              name: options.doctorData.name || DEFAULT_DOCTOR.name,
              specialization: options.doctorData.speciality || options.doctorData.specialization || DEFAULT_DOCTOR.specialization,
              department: options.doctorData.speciality || options.doctorData.department || DEFAULT_DOCTOR.department,
              avatar: options.doctorData.image || options.doctorData.avatar || DEFAULT_DOCTOR.avatar,
            }
          : DEFAULT_DOCTOR;
        set({ isAuthenticated: true, activeDoctor: fallbackDoc });
        get().addToast(`Backend unreachable: running in clinical fallback preview for ${fallbackDoc.name}.`, 'info');
        return { success: true, offline: true };
      }
      throw error;
    }
  },

  logout: () => {
    doctorService.logout();
    set({ isAuthenticated: false, activeTab: 'dashboard' });
    get().addToast('Signed out of Doctor Portal successfully.', 'info');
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
  appointments: INITIAL_APPOINTMENTS,
  admittedPatients: INITIAL_ADMITTED_PATIENTS,
  prescriptions: INITIAL_PRESCRIPTIONS,
  emrRecords: INITIAL_EMR_RECORDS,
  notifications: INITIAL_NOTIFICATIONS,
  availability: INITIAL_AVAILABILITY,
  clinicalStats: CLINICAL_STATS,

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
  updateAppointmentStatus: (aptId, newStatus) => {
    set((state) => ({
      appointments: state.appointments.map((apt) =>
        apt.id === aptId ? { ...apt, status: newStatus } : apt
      ),
    }));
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

  startConsultationForPatient: (patientId) => {
    const apt = get().appointments.find((a) => a.patientId === patientId) || get().appointments[0];
    set({
      selectedPatientId: patientId,
      activeTab: 'consultation',
      activeConsultation: {
        patientId,
        chiefComplaints: apt?.chiefComplaints || '',
        clinicalObservations: '',
        diagnoses: [],
        orderedLabs: [],
        provisionalMedicines: [],
        nursingInstructions: '',
        followUpInDays: 14,
      },
    });
    if (apt && apt.status === 'Waiting') {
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
      const newRx = {
        id: `rx-${Date.now()}`,
        rxNumber: `RX-LH-${Math.floor(1000 + Math.random() * 9000)}`,
        patientId: selectedPatientId,
        patientName: apt?.patientName || 'Consultation Patient',
        uhid: apt?.uhid || 'LH-2026-UNKNOWN',
        date: new Date().toISOString().split('T')[0],
        diagnosis: consultationData.diagnoses?.map((d) => d.name).join(', ') || 'Cardiological Review',
        doctorName: get().activeDoctor.name,
        speciality: get().activeDoctor.department,
        medicines: consultationData.provisionalMedicines,
        generalAdvice: consultationData.nursingInstructions || 'Adequate rest and compliance with medication.',
        followUpDate: `${consultationData.followUpInDays} Days`,
      };
      set((state) => ({ prescriptions: [newRx, ...state.prescriptions] }));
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
  createPrescription: (rxData) => {
    const newRx = {
      id: `rx-${Date.now()}`,
      rxNumber: `RX-LH-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      doctorName: get().activeDoctor.name,
      speciality: get().activeDoctor.department,
      ...rxData,
    };
    set((state) => ({ prescriptions: [newRx, ...state.prescriptions] }));
    get().addToast('Official prescription generated successfully.', 'success');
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
