import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../../axios/axios';

export const PatientContext = createContext();

const initialPatientProfile = {
  id: 'PAT-2026-8842',
  fullName: 'Eleanor Vance',
  email: 'eleanor.vance@lunarhealth.org',
  phone: '+1 (555) 234-5678',
  dob: '1992-06-15',
  gender: 'Female',
  bloodGroup: 'O+',
  height: '168 cm',
  weight: '62 kg',
  address: '742 Evergreen Terrace, Sector 4, Metro City',
  emergencyContact: {
    name: 'Robert Vance',
    relation: 'Spouse',
    phone: '+1 (555) 987-6543',
  },
  allergies: ['Penicillin', 'Peanuts', 'Latex'],
  chronicConditions: ['Mild Asthma', 'Hypertension (Controlled)'],
  pastSurgeries: ['Appendectomy (2018)'],
  insurance: {
    provider: 'Aethel Global Health',
    policyNumber: 'AGH-992014-X',
    validUntil: '2027-12-31',
    coverage: '100% In-Patient, 80% OPD',
  }
};

const initialDoctors = [
  {
    id: 'doc-1',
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
    id: 'doc-2',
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
    id: 'doc-3',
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
    id: 'doc-4',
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
    id: 'doc-5',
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

const initialAppointments = [
  {
    id: 'APT-9941',
    doctorId: 'doc-1',
    doctorName: 'Dr. Marcus Vance',
    doctorSpecialty: 'Cardiology',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    date: '2026-09-28',
    time: '11:30 AM',
    mode: 'In-Person',
    location: 'Building A - Room 304',
    reason: 'Quarterly Cardiac Follow-up & ECG Review',
    status: 'Upcoming',
    fee: '$120',
    paymentStatus: 'Paid'
  },
  {
    id: 'APT-9820',
    doctorId: 'doc-4',
    doctorName: 'Dr. Elena Rostova',
    doctorSpecialty: 'Dermatology',
    doctorAvatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    date: '2026-10-05',
    time: '03:00 PM',
    mode: 'Video Call',
    location: 'Telehealth Virtual Room 4',
    reason: 'Routine Skin Allergy Evaluation',
    status: 'Upcoming',
    fee: '$95',
    paymentStatus: 'Pending'
  },
  {
    id: 'APT-8712',
    doctorId: 'doc-5',
    doctorName: 'Dr. James Sterling',
    doctorSpecialty: 'General Medicine',
    doctorAvatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
    date: '2026-08-14',
    time: '10:30 AM',
    mode: 'In-Person',
    location: 'Building A - Room 205',
    reason: 'Annual Preventive Health Checkup',
    status: 'Completed',
    fee: '$85',
    paymentStatus: 'Paid',
    summaryNotes: 'Vital signs within optimal range. Cholesterol slightly elevated (HDL: 52, LDL: 124). Recommended low-sodium dietary adjustments.'
  }
];

const initialReports = [
  {
    id: 'REP-7731',
    title: 'Comprehensive Lipid & Cardiac Biomarker Panel',
    type: 'Lab Test',
    date: '2026-09-12',
    doctor: 'Dr. Marcus Vance',
    department: 'Cardiology',
    status: 'Ready',
    fileSize: '2.4 MB',
    summary: 'Total Cholesterol: 198 mg/dL, HDL: 52 mg/dL, Triglycerides: 140 mg/dL. Troponin I: Negative.',
    results: [
      { name: 'Total Cholesterol', value: '198 mg/dL', refRange: '< 200 mg/dL', status: 'Normal' },
      { name: 'HDL Cholesterol', value: '52 mg/dL', refRange: '> 40 mg/dL', status: 'Optimal' },
      { name: 'LDL Cholesterol', value: '124 mg/dL', refRange: '< 100 mg/dL', status: 'Slightly High' },
      { name: 'Triglycerides', value: '140 mg/dL', refRange: '< 150 mg/dL', status: 'Normal' }
    ]
  },
  {
    id: 'REP-7629',
    title: 'Holter ECG 24-Hour Continuous Monitoring',
    type: 'Diagnostic Scan',
    date: '2026-09-02',
    doctor: 'Dr. Marcus Vance',
    department: 'Cardiology',
    status: 'Ready',
    fileSize: '5.8 MB',
    summary: 'Sinus rhythm throughout. Average HR: 72 bpm. Minimal sinus arrhythmia observed during night hours. No ischemic ST changes.',
    results: [
      { name: 'Avg Heart Rate', value: '72 bpm', refRange: '60 - 100 bpm', status: 'Normal' },
      { name: 'Max Heart Rate', value: '128 bpm', refRange: '< 160 bpm', status: 'Normal' },
      { name: 'Premature Ventricular Contractions (PVCs)', value: '14 total', refRange: '< 100/day', status: 'Normal' }
    ]
  },
  {
    id: 'REP-6510',
    title: 'Complete Blood Count (CBC) with Differential',
    type: 'Lab Test',
    date: '2026-08-14',
    doctor: 'Dr. James Sterling',
    department: 'General Medicine',
    status: 'Ready',
    fileSize: '1.2 MB',
    summary: 'Hemoglobin: 13.8 g/dL, WBC: 6.8 x10^3/uL, Platelets: 245 x10^3/uL. All cell indices unremarkable.',
    results: [
      { name: 'Hemoglobin', value: '13.8 g/dL', refRange: '12.0 - 15.5 g/dL', status: 'Normal' },
      { name: 'WBC Count', value: '6.8 k/uL', refRange: '4.5 - 11.0 k/uL', status: 'Normal' },
      { name: 'Platelets', value: '245 k/uL', refRange: '150 - 450 k/uL', status: 'Normal' }
    ]
  }
];

const initialInvoices = [
  {
    id: 'INV-2026-091',
    service: 'Dermatology Virtual Consultation',
    doctor: 'Dr. Elena Rostova',
    date: '2026-09-22',
    dueDate: '2026-10-06',
    amount: 95.00,
    status: 'Pending',
    items: [
      { description: 'Teleconsultation Fee', cost: 75.00 },
      { description: 'Digital Prescription Processing', cost: 20.00 }
    ]
  },
  {
    id: 'INV-2026-088',
    service: 'Lipid & Cardiac Lab Panel',
    doctor: 'Dr. Marcus Vance',
    date: '2026-09-12',
    dueDate: '2026-09-26',
    amount: 145.00,
    status: 'Paid',
    paidDate: '2026-09-14',
    method: 'Credit Card (**** 4821)',
    items: [
      { description: 'Blood Draw & Processing', cost: 25.00 },
      { description: 'Lipid Profile Assay', cost: 120.00 }
    ]
  },
  {
    id: 'INV-2026-074',
    service: 'OPD Consultation & ECG Recording',
    doctor: 'Dr. James Sterling',
    date: '2026-08-14',
    dueDate: '2026-08-28',
    amount: 185.00,
    status: 'Paid',
    paidDate: '2026-08-14',
    method: 'Aethel Insurance Direct Claim',
    items: [
      { description: 'Senior Physician Consultation', cost: 85.00 },
      { description: '12-Lead Diagnostic ECG', cost: 100.00 }
    ]
  }
];

const initialNotifications = [
  {
    id: 'notif-1',
    title: 'Upcoming Appointment Reminder',
    message: 'Your Cardiology consultation with Dr. Marcus Vance is scheduled for Sep 28 at 11:30 AM.',
    time: '2 hours ago',
    read: false,
    type: 'appointment'
  },
  {
    id: 'notif-2',
    title: 'Lab Test Result Ready',
    message: 'Your Comprehensive Lipid & Cardiac Biomarker Panel results are now available to view.',
    time: 'Yesterday',
    read: false,
    type: 'report'
  },
  {
    id: 'notif-3',
    title: 'Invoice Payment Received',
    message: 'Thank you! Payment of $145.00 for INV-2026-088 has been confirmed.',
    time: 'Sep 14',
    read: true,
    type: 'payment'
  }
];

const initialPrescriptions = [
  {
    id: 'RX-2026-0042',
    source: 'Lunar Hospitals',
    type: 'hospital',
    doctorName: 'Dr. Marcus Vance',
    doctorSpecialty: 'Senior Interventional Cardiologist',
    doctorDepartment: 'Cardiology',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    date: '2026-09-12',
    validUntil: '2026-12-12',
    prescriptionNumber: 'LH-RX-98234',
    diagnosis: 'Essential Hypertension & Mild Hyperlipidemia',
    status: 'Active',
    advice: 'Low sodium diet (< 2g/day), 30 minutes daily brisk walking. Schedule follow-up lipid test in 8 weeks.',
    pharmacyStatus: 'Dispensed (Central Pharmacy)',
    medications: [
      {
        id: 'med-1',
        name: 'Atorvastatin (Lipitor)',
        dosage: '20 mg',
        form: 'Tablet',
        frequency: 'Once Daily',
        timing: 'Night (After Dinner)',
        duration: '90 Days',
        instructions: 'Take after evening meal with full glass of water. Avoid grapefruit juice.',
        refillsLeft: 2,
        isActive: true
      },
      {
        id: 'med-2',
        name: 'Telmisartan (Micardis)',
        dosage: '40 mg',
        form: 'Tablet',
        frequency: 'Once Daily',
        timing: 'Morning (Before Breakfast)',
        duration: '90 Days',
        instructions: 'Take at the same time each morning. Monitor BP bi-weekly.',
        refillsLeft: 2,
        isActive: true
      }
    ]
  },
  {
    id: 'RX-2026-0038',
    source: 'Lunar Hospitals',
    type: 'hospital',
    doctorName: 'Dr. James Sterling',
    doctorSpecialty: 'Internal Medicine Lead',
    doctorDepartment: 'General Medicine',
    doctorAvatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
    date: '2026-08-14',
    validUntil: '2026-08-28',
    prescriptionNumber: 'LH-RX-84190',
    diagnosis: 'Upper Respiratory Tract Infection (Post-Recovery)',
    status: 'Completed',
    advice: 'Warm saline gargle twice daily, adequate hydration, avoid chilled beverages.',
    pharmacyStatus: 'Completed',
    medications: [
      {
        id: 'med-3',
        name: 'Amoxicillin & Clavulanate (Augmentin)',
        dosage: '625 mg',
        form: 'Tablet',
        frequency: 'Twice Daily',
        timing: 'Morning & Night (After Food)',
        duration: '5 Days (Completed)',
        instructions: 'Complete full 5-day antibiotic course.',
        refillsLeft: 0,
        isActive: false
      },
      {
        id: 'med-4',
        name: 'Levocetirizine',
        dosage: '5 mg',
        form: 'Tablet',
        frequency: 'Once Daily',
        timing: 'Night (Bedtime)',
        duration: '5 Days',
        instructions: 'Take if allergic rhinitis symptoms occur.',
        refillsLeft: 0,
        isActive: false
      }
    ]
  },
  {
    id: 'RX-2026-0029',
    source: 'Lunar Hospitals',
    type: 'hospital',
    doctorName: 'Dr. Elena Rostova',
    doctorSpecialty: 'Cosmetic & Clinical Dermatologist',
    doctorDepartment: 'Dermatology',
    doctorAvatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    date: '2026-07-10',
    validUntil: '2026-10-10',
    prescriptionNumber: 'LH-RX-72018',
    diagnosis: 'Mild Contact Dermatitis & Xerosis',
    status: 'Active',
    advice: 'Use fragrance-free cleanser, apply moisturizer within 3 minutes of bathing.',
    pharmacyStatus: 'Dispensed',
    medications: [
      {
        id: 'med-5',
        name: 'Hydrocortisone 1% Topical Cream',
        dosage: 'Thin layer',
        form: 'Topical Cream',
        frequency: 'Twice Daily',
        timing: 'Morning & Evening',
        duration: '14 Days',
        instructions: 'Apply gently to affected skin after cleansing.',
        refillsLeft: 1,
        isActive: true
      }
    ]
  },
  {
    id: 'RX-PREV-0012',
    source: 'Patient Added (External)',
    type: 'patient',
    doctorName: 'Dr. V. K. Nambiar',
    clinicOrHospital: 'Apollo Specialty Clinic, Bengaluru',
    date: '2025-11-20',
    validUntil: 'Historical Reference',
    prescriptionNumber: 'PREV-AP-5412',
    diagnosis: 'Seasonal Bronchial Allergy / Cold Flare-up',
    status: 'Historical Record',
    advice: 'Avoid abrupt exposure to cold weather or dust.',
    patientNotes: 'Previous prescription from 2025 winter for managing respiratory sensitivity.',
    attachmentName: 'Prescription_Apollo_Nov2025.pdf',
    attachmentSize: '1.8 MB',
    medications: [
      {
        id: 'med-6',
        name: 'Montelukast Sodium (Montair LC)',
        dosage: '10 mg',
        form: 'Tablet',
        frequency: 'Once Daily',
        timing: 'Night',
        duration: '30 Days',
        instructions: 'Take at night during seasonal changes.',
        refillsLeft: 0,
        isActive: false
      },
      {
        id: 'med-7',
        name: 'Budesonide Inhaler (Budecort 200)',
        dosage: '200 mcg',
        form: 'Inhaler / MDI',
        frequency: 'Twice Daily (SOS)',
        timing: 'Morning & Night',
        duration: 'As needed',
        instructions: 'Rinse mouth thoroughly with water after inhalation.',
        refillsLeft: 0,
        isActive: true
      }
    ]
  }
];

export const PatientProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return typeof window !== 'undefined' && Boolean(sessionStorage.getItem('authToken'));
  });
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'book', 'appointments', 'reports', 'prescriptions', 'payments', 'profile', 'login', 'register'
  const [patient, setPatient] = useState(null); // Loaded from live backend GET /patient-profile
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [doctors] = useState(initialDoctors);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [reports] = useState(initialReports);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [prescriptions, setPrescriptions] = useState(initialPrescriptions);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);

  const fetchProfile = useCallback(async () => {
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;
    if (!token) {
      setPatient(null);
      return;
    }

    setIsProfileLoading(true);
    setProfileError(null);
    try {
      const response = await axiosInstance.get('/patient-profile');
      const data = response.data?.data || response.data;
      if (data) {
        const normalized = {
          ...data,
          id: data.PatientId || data.id,
          PatientId: data.PatientId,
          UserId: data.UserId,
          PatientMRN: data.PatientMRN,
          fullName: data.FullName || [data.FirstName, data.LastName].filter(Boolean).join(' ') || data.fullName || '',
          firstName: data.FirstName || '',
          lastName: data.LastName || '',
          gender: data.Gender || data.gender || 'Male',
          dob: data.DateOfBirth || data.dob || '',
          dateOfBirth: data.DateOfBirth || data.dob || '',
          phone: data.Phone || data.phone || '',
          email: data.Email || data.email || '',
          address: data.Address || data.address || '',
          bloodGroup: data.BloodGroup || data.bloodGroup || '',
          height: data.Height !== null && data.Height !== undefined ? String(data.Height) : '',
          weight: data.Weight !== null && data.Weight !== undefined ? String(data.Weight) : '',
          allergies: data.Allergies
            ? (typeof data.Allergies === 'string'
                ? (data.Allergies.toLowerCase() === 'none' ? [] : data.Allergies.split(',').map((a) => a.trim()).filter(Boolean))
                : data.Allergies)
            : [],
          emergencyContact: {
            name: data.RelativeName || '',
            relation: data.RelativeRelationship || '',
            phone: data.RelativePhone || '',
          },
          relativeName: data.RelativeName || '',
          relativeRelationship: data.RelativeRelationship || '',
          relativePhone: data.RelativePhone || '',
        };
        setPatient(normalized);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.networkDiagnostic || err.message || 'Failed to load profile from backend.';
      setProfileError(msg);
      // DO NOT silently overwrite with fake mock data!
    } finally {
      setIsProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleAuth = () => {
      const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;
      setIsAuthenticated(Boolean(token));
      if (token) {
        fetchProfile();
      } else {
        setPatient(null);
      }
    };

    handleAuth();

    window.addEventListener('storage', handleAuth);
    window.addEventListener('auth-change', handleAuth);
    return () => {
      window.removeEventListener('storage', handleAuth);
      window.removeEventListener('auth-change', handleAuth);
    };
  }, [fetchProfile]);

  const loginUser = (_email, _password) => {
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    fetchProfile();
    return true;
  };

  const logoutUser = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('authUser');
    window.dispatchEvent(new Event('auth-change'));
    window.dispatchEvent(new Event('storage'));
    setIsAuthenticated(false);
    setActiveTab('login');
    setPatient(null);
  };

  const registerUser = (userData) => {
    setPatient((prev) => ({
      ...prev,
      ...userData
    }));
    setIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  const addAppointment = (newAppt) => {
    const created = {
      id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
      ...newAppt,
      status: 'Upcoming',
      paymentStatus: 'Pending'
    };
    setAppointments([created, ...appointments]);
    // Add notification
    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Appointment Booked Successfully',
      message: `Your appointment with ${newAppt.doctorName} on ${newAppt.date} at ${newAppt.time} has been confirmed.`,
      time: 'Just now',
      read: false,
      type: 'appointment'
    };
    setNotifications([newNotif, ...notifications]);
    return created;
  };

  const cancelAppointment = (appointmentId) => {
    setAppointments(appointments.map(apt => apt.id === appointmentId ? { ...apt, status: 'Cancelled' } : apt));
  };

  const rescheduleAppointment = (appointmentId, newDate, newTime) => {
    setAppointments(appointments.map(apt => apt.id === appointmentId ? { ...apt, date: newDate, time: newTime } : apt));
  };

  const payInvoice = (invoiceId, paymentMethod) => {
    setInvoices(invoices.map(inv => {
      if (inv.id === invoiceId) {
        return {
          ...inv,
          status: 'Paid',
          paidDate: new Date().toISOString().split('T')[0],
          method: paymentMethod
        };
      }
      return inv;
    }));
    // Also mark linked appointment payment status as paid if any match
    const paidInv = invoices.find(i => i.id === invoiceId);
    if (paidInv) {
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'Payment Successful',
        message: `Payment of $${paidInv.amount.toFixed(2)} for ${paidInv.service} was completed successfully.`,
        time: 'Just now',
        read: false,
        type: 'payment'
      };
      setNotifications([newNotif, ...notifications]);
    }
  };

  const addPrescription = (newPrescription) => {
    const created = {
      id: `RX-PREV-${Math.floor(1000 + Math.random() * 9000)}`,
      source: 'Patient Added (External)',
      type: 'patient',
      status: 'Patient Record',
      prescriptionNumber: `EXT-RX-${Math.floor(10000 + Math.random() * 90000)}`,
      ...newPrescription
    };
    setPrescriptions([created, ...prescriptions]);

    // Add confirmation notification
    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Previous Prescription Added',
      message: `Prescription from ${newPrescription.doctorName || newPrescription.clinicOrHospital || 'External Physician'} has been saved to your records.`,
      time: 'Just now',
      read: false,
      type: 'report'
    };
    setNotifications([newNotif, ...notifications]);
    return created;
  };

  const deletePrescription = (prescriptionId) => {
    setPrescriptions(prescriptions.filter(p => p.id !== prescriptionId));
  };

  const toggleMedicationActive = (prescriptionId, medId) => {
    setPrescriptions(prescriptions.map(p => {
      if (p.id === prescriptionId) {
        return {
          ...p,
          medications: p.medications.map(m => m.id === medId ? { ...m, isActive: !m.isActive } : m)
        };
      }
      return p;
    }));
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const updateProfile = (updatedFields) => {
    setPatient(prev => ({ ...prev, ...updatedFields }));
  };

  const startBookingWithDoctor = (doc) => {
    setSelectedDoctorForBooking(doc);
    setActiveTab('book');
  };

  return (
    <PatientContext.Provider value={{
      isAuthenticated,
      setIsAuthenticated,
      activeTab,
      setActiveTab,
      patient,
      doctors,
      appointments,
      reports,
      invoices,
      prescriptions,
      notifications,
      selectedDoctorForBooking,
      setSelectedDoctorForBooking,
      loginUser,
      logoutUser,
      registerUser,
      addAppointment,
      cancelAppointment,
      rescheduleAppointment,
      payInvoice,
      addPrescription,
      deletePrescription,
      toggleMedicationActive,
      markAllNotificationsRead,
      updateProfile,
      startBookingWithDoctor,
      fetchProfile,
      isProfileLoading,
      profileError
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

