import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { appointmentSchema } from '../schemas/appointmentSchema';
import { bookAppointmentFromLanding } from '../services/appointmentService';
import axiosInstance from '../../../axios/axios';
import { DEPARTMENTS_DATA } from '../../departments/data/departments';
import { initialDoctors } from '../../../portals/superadmin/data/mockData';
import { useUIStore } from '../../../stores/uiStore';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Building2,
  Stethoscope,
  Sparkles,
  QrCode,
  Printer,
  Download,
  ShieldCheck,
  MapPin,
  FileText,
  X,
  Star,
  Award,
  Sun,
  Sunset,
  AlertCircle,
  Copy,
  Check,
  Loader2,
  CalendarDays,
  IndianRupee,
  BadgeAlert,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  printConsultationPass,
  downloadConsultationPass,
} from '../../../utils/printConsultationPass';

// Helper to get today's date in YYYY-MM-DD
const getTodayDate = () => new Date().toISOString().split('T')[0];

const getFutureDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

// Day abbreviation to standard day name mapping
const DAY_NAME_TO_ABBR = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

// Convert 12-hour slot (e.g. "10:30 AM") to 24-hour "HH:mm"
const convertTo24Hour = (time12h) => {
  if (!time12h) return '10:00';
  if (/^\d{2}:\d{2}$/.test(time12h)) return time12h;

  const [time, modifier] = time12h.split(' ');
  let [hours, minutes] = time.split(':');
  if (hours === '12') {
    hours = '00';
  }
  if (modifier?.toUpperCase() === 'PM') {
    hours = parseInt(hours, 10) + 12;
  }
  return `${String(hours).padStart(2, '0')}:${minutes}`;
};

// Calculate age from date of birth
const calculateAge = (dobString) => {
  if (!dobString) return null;
  const birth = new Date(dobString);
  if (isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
};

// Load real doctors directly from database / SuperAdmin system storage
export const getSystemDoctors = () => {
  try {
    const saved = localStorage.getItem('lunar_doctors_v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure saved list has doctors across diverse specialties
        const hasDiverseSpecialties = parsed.some((d) => {
          const s = (d.specialty || d.department || '').toLowerCase();
          return (
            s.includes('neuro') ||
            s.includes('ortho') ||
            s.includes('pediat') ||
            s.includes('medic') ||
            s.includes('oncol') ||
            s.includes('trauma') ||
            s.includes('icu')
          );
        });
        if (hasDiverseSpecialties) {
          return parsed.filter((d) => d.isActive !== false);
        }
        // If saved list was only Cardiology, merge initial specialists
        const existingIds = new Set(parsed.map((d) => Number(d.id)));
        const missing = initialDoctors.filter((d) => !existingIds.has(Number(d.id)));
        const combined = [...parsed, ...missing];
        try {
          localStorage.setItem('lunar_doctors_v2', JSON.stringify(combined));
        } catch (_) { }
        return combined.filter((d) => d.isActive !== false);
      }
    }
  } catch (e) {
    console.warn('Could not read saved doctors:', e);
  }
  return initialDoctors.filter((d) => d.isActive !== false);
};

// Dynamically check if a time slot has already passed for the given date
export const isSlotPassed = (slot12h, selectedDateStr) => {
  if (!selectedDateStr) return false;
  const now = new Date();
  const [year, month, day] = selectedDateStr.split('-').map(Number);
  const selectedDateObj = new Date(year, month - 1, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (selectedDateObj > today) return false;
  if (selectedDateObj < today) return true;

  const slot24 = convertTo24Hour(slot12h);
  const [slotH, slotM] = slot24.split(':').map(Number);
  const slotMinutes = (slotH || 0) * 60 + (slotM || 0);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return slotMinutes <= currentMinutes;
};

export const AppointmentWizard = ({ isModal = false, onCloseModal }) => {
  const { appointmentPrefill } = useUIStore();
  const [currentScreen, setCurrentScreen] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [lastSubmissionData, setLastSubmissionData] = useState(null);
  const [apiSuccessData, setApiSuccessData] = useState(null);
  const [copiedMRN, setCopiedMRN] = useState(false);

  // Dynamic doctors list synced with SuperAdmin & database records
  const [doctorsList, setDoctorsList] = useState(getSystemDoctors);

  // Load real active doctors from backend API (GET /doctors) on mount
  useEffect(() => {
    let isMounted = true;
    const fetchLiveDoctors = async () => {
      try {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;
        const config = token ? { timeout: 6000 } : { skipAuth: true, timeout: 6000 };
        const res = await axiosInstance.get('/doctors', config);
        const rawDocs = res.data?.data || res.data || [];
        if (Array.isArray(rawDocs) && rawDocs.length > 0 && isMounted) {
          const formatted = rawDocs.map((doc, idx) => {
            const id = doc.DoctorId ?? doc.doctorId ?? doc.id ?? idx + 1;
            const firstName = doc.first_name || doc.FirstName || '';
            const lastName = doc.last_name || doc.LastName || '';
            const name =
              doc.DoctorName ||
              doc.doctorName ||
              doc.name ||
              (firstName || lastName ? `Dr. ${firstName} ${lastName}`.trim() : `Dr. Specialist ${id}`);
            const spec =
              doc.Specialization ||
              doc.specialization ||
              doc.specialty ||
              doc.department ||
              'Cardiology';
            const fee = doc.ConsultationFee ?? doc.consultationFee ?? doc.fee ?? 1000;
            const days = doc.AvailableDays || doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
            const availableDays = Array.isArray(days)
              ? days
              : String(days).split(',').map((d) => d.trim().slice(0, 3));
            const timings =
              doc.ShiftTime || doc.shiftTime || doc.OpdTimings || doc.opdTimings || '09:00 AM - 02:00 PM';
            const room = doc.OpdCabin || doc.roomNumber || 'OPD Suite 201';

            return {
              ...doc,
              id: Number(id) || id,
              DoctorId: id,
              doctorId: id,
              name,
              specialty: spec,
              specialization: spec,
              department: spec,
              consultationFee: fee,
              availableDays,
              opdTimings: timings,
              roomNumber: room,
              isActive: doc.isActive !== false && doc.status !== 'Inactive',
            };
          });

          setDoctorsList((prev) => {
            const liveIds = new Set(formatted.map((d) => Number(d.id)));
            const nonOverlapping = prev.filter((d) => !liveIds.has(Number(d.id)));
            return [...formatted, ...nonOverlapping];
          });
        }
      } catch (err) {
        console.debug('Could not load live doctors from /doctors (using local list):', err.message);
      }
    };

    fetchLiveDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const syncDocs = () => {
      setDoctorsList(getSystemDoctors());
    };
    window.addEventListener('storage', syncDocs);
    window.addEventListener('hms_doctors_updated', syncDocs);
    return () => {
      window.removeEventListener('storage', syncDocs);
      window.removeEventListener('hms_doctors_updated', syncDocs);
    };
  }, []);

  const todayStr = getTodayDate();
  const tomorrowStr = getFutureDate(1);
  const in2DaysStr = getFutureDate(2);

  const quickDates = [
    { label: 'Today', date: todayStr },
    { label: 'Tomorrow', date: tomorrowStr },
    { label: 'In 2 Days', date: in2DaysStr },
  ];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(appointmentSchema),
    mode: 'onChange',
    defaultValues: {
      specialityId: appointmentPrefill?.specialityId || '',
      doctorId: appointmentPrefill?.doctorId ? Number(appointmentPrefill.doctorId) : '',
      appointmentDate: '',
      timeSlot: '',
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      dateOfBirth: '',
      gender: 'Male',
      reasonForVisit: '',
      isFirstVisit: true,
    },
  });

  const selectedSpecialityId = watch('specialityId');
  const selectedDoctorId = watch('doctorId');
  const selectedDate = watch('appointmentDate');
  const selectedTimeSlot = watch('timeSlot');
  const selectedGender = watch('gender');
  const patientName = watch('patientName');
  const patientEmail = watch('patientEmail');
  const patientPhone = watch('patientPhone');
  const selectedDob = watch('dateOfBirth');
  const calculatedAge = useMemo(() => calculateAge(selectedDob), [selectedDob]);

  // Filter doctors strictly by selected stream/department (do NOT fallback to all doctors)
  const filteredDoctors = useMemo(() => {
    if (!selectedSpecialityId) return [];
    const sId = selectedSpecialityId.toLowerCase();
    return doctorsList.filter((d) => {
      const spec = (d.specialty || d.department || '').toLowerCase();
      if (sId === 'cardiology') return spec.includes('cardio');
      if (sId === 'neurology') return spec.includes('neuro') || spec.includes('brain');
      if (sId === 'orthopaedics' || sId === 'orthopedics') return spec.includes('ortho') || spec.includes('joint');
      if (sId === 'pediatrics') return spec.includes('pediat') || spec.includes('neonat') || spec.includes('child');
      if (sId === 'trauma') return spec.includes('trauma') || spec.includes('emerg');
      if (sId === 'general-medicine') return spec.includes('general') || spec.includes('internal') || spec.includes('medic');
      if (sId === 'oncology') return spec.includes('oncol') || spec.includes('cancer');
      if (sId === 'critical-care') return spec.includes('icu') || spec.includes('critical');
      return spec.includes(sId);
    });
  }, [doctorsList, selectedSpecialityId]);

  // Selected doctor object from real database doctors list
  const selectedDocObj = useMemo(() => {
    if (!selectedDoctorId) return null;
    return doctorsList.find((d) => Number(d.id) === Number(selectedDoctorId)) || null;
  }, [selectedDoctorId, doctorsList]);

  const selectedSpecObj = useMemo(() => {
    if (!selectedSpecialityId) return null;
    return DEPARTMENTS_DATA.find((d) => d.id === selectedSpecialityId) || null;
  }, [selectedSpecialityId]);

  // Check if doctor is available on the selected day of week
  const selectedDayAbbr = useMemo(() => {
    if (!selectedDate) return '';
    const dayIndex = new Date(selectedDate).getDay();
    return DAY_NAME_TO_ABBR[dayIndex] || '';
  }, [selectedDate]);

  const isDoctorAvailableOnDate = useMemo(() => {
    if (!selectedDocObj || !selectedDayAbbr) return true;
    const days = selectedDocObj?.availableDays || selectedDocObj?.availabilityDays;
    if (!days || !Array.isArray(days) || days.length === 0) return true;
    return days.includes(selectedDayAbbr);
  }, [selectedDocObj, selectedDayAbbr]);

  // Dynamic slot generation based on doctor shift timing
  const dynamicSlots = useMemo(() => {
    const shift = selectedDocObj?.opdTimings || selectedDocObj?.shiftTiming || '09:00 AM - 02:00 PM';
    if (shift.includes('05:00') || shift.includes('17:00')) {
      return {
        morning: ['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'],
        afternoon: ['02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'],
      };
    }
    if (shift.includes('01:00') || shift.includes('13:00')) {
      return {
        morning: ['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'],
        afternoon: [],
      };
    }
    // Default 09:00-14:00
    return {
      morning: ['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'],
      afternoon: ['01:00 PM', '01:30 PM'],
    };
  }, [selectedDocObj]);

  // Reset doctorId when stream changes if current doctor doesn't belong to the newly selected stream
  useEffect(() => {
    if (selectedDoctorId) {
      const isDocInList = filteredDoctors.some(
        (d) => Number(d.id) === Number(selectedDoctorId)
      );
      if (!isDocInList) {
        setValue('doctorId', '');
      }
    }
  }, [selectedSpecialityId, filteredDoctors, selectedDoctorId, setValue]);

  // Dynamically reset timeSlot if user chooses Today and slot has already passed
  useEffect(() => {
    if (selectedDate === todayStr && selectedTimeSlot) {
      if (isSlotPassed(selectedTimeSlot, selectedDate)) {
        setValue('timeSlot', '');
      }
    }
  }, [selectedDate, selectedTimeSlot, todayStr, setValue]);

  // Prefill handling
  useEffect(() => {
    if (appointmentPrefill?.specialityId) {
      setValue('specialityId', appointmentPrefill.specialityId);
    }
    if (appointmentPrefill?.doctorId) {
      setValue('doctorId', Number(appointmentPrefill.doctorId));
    }
  }, [appointmentPrefill, setValue]);

  // Advance to Screen 2 after validating Patient Details
  const handleGoToScreen2 = async () => {
    setSubmitError(null);
    const isValidScreen1 = await trigger([
      'patientName',
      'patientEmail',
      'patientPhone',
      'dateOfBirth',
      'gender',
      'reasonForVisit',
    ]);
    if (isValidScreen1) {
      setCurrentScreen(2);
    }
  };

  // Submit real booking to backend API
  const onSubmit = async (data) => {
    setSubmitError(null);
    setLastSubmissionData(data);
    clearErrors();

    // Verification check for clinical stream
    if (!data.specialityId) {
      setError('specialityId', { message: 'Please select a clinical specialty / department' });
      return;
    }

    // Verification check for doctor
    if (!data.doctorId) {
      setError('doctorId', { message: 'Please select an attending doctor' });
      return;
    }

    // Verification check for appointment date
    if (!data.appointmentDate) {
      setError('appointmentDate', { message: 'Please select an appointment date' });
      return;
    }

    // Verification check for time slot
    if (!data.timeSlot) {
      setError('timeSlot', { message: 'Please select a consultation time slot' });
      return;
    }

    // Verification check if time slot has passed
    if (isSlotPassed(data.timeSlot, data.appointmentDate)) {
      setError('timeSlot', { message: 'This slot has already elapsed. Please select a future time slot.' });
      return;
    }

    // Verification check for doctor's working day
    if (!isDoctorAvailableOnDate) {
      const daysStr = selectedDocObj?.availableDays?.join(', ') || selectedDocObj?.availabilityDays?.join(', ') || 'selected clinic days';
      setSubmitError(
        `${selectedDocObj?.name} is only available on ${daysStr}. Please select a matching date.`
      );
      return;
    }

    const time24 = convertTo24Hour(data.timeSlot);
    const appointmentDateTime = `${data.appointmentDate}T${time24}`;

    const apiPayload = {
      fullName: data.patientName.trim(),
      email: data.patientEmail.trim().toLowerCase(),
      phone: data.patientPhone.trim(),
      dateOfBirth: data.dateOfBirth,
      gender: data.gender, // 'Male' | 'Female' | 'Other'
      bloodGroup: data.bloodGroup || 'O+',
      doctorId: Number(data.doctorId),
      appointmentDateTime,
      reason: data.reasonForVisit?.trim() || null,
    };

    const synchronizeAndCompleteAppointment = (appointmentId, patientMRN, confirmedDoctor, backendData = {}) => {
      // 1. Calculate endTime (30 min slot)
      const [sh, sm] = time24.split(':').map(Number);
      const endTotal = (sh || 9) * 60 + (sm || 0) + 30;
      const endH = String(Math.floor(endTotal / 60)).padStart(2, '0');
      const endM = String(endTotal % 60).padStart(2, '0');
      const endTime24 = `${endH}:${endM}`;

      // 2. Synchronize to Doctor Portal Schedule Events (for Schedule Timeline & Reminders Bell)
      const newScheduleEvent = {
        id: `apt-evt-${appointmentId}`,
        appointmentId,
        title: `Consultation - ${data.patientName}`,
        patientName: data.patientName,
        patientId: patientMRN,
        doctorId: Number(data.doctorId),
        doctorName: confirmedDoctor?.name || 'Dr. Attending Specialist',
        date: data.appointmentDate,
        startTime: time24,
        endTime: endTime24,
        duration: '30 min',
        type: 'consultation',
        status: 'Scheduled',
        priority: 'routine',
        location: confirmedDoctor?.roomNumber || 'OPD Suite 201',
        notes: data.reasonForVisit || 'Landing page patient consultation reservation',
        reminder: '15m',
        phone: data.patientPhone,
        email: data.patientEmail,
        createdAt: new Date().toISOString(),
        isRead: false,
      };

      try {
        const savedEvents = localStorage.getItem('doctor_schedule_events_v2');
        const eventsList = savedEvents ? JSON.parse(savedEvents) : [];
        localStorage.setItem(
          'doctor_schedule_events_v2',
          JSON.stringify([
            newScheduleEvent,
            ...eventsList.filter((e) => e.id !== newScheduleEvent.id),
          ])
        );
      } catch (e) {
        console.warn('Could not save doctor schedule event:', e);
      }

      // 3. Synchronize to Doctor Portal Appointments List
      const newDoctorAppointment = {
        id: `apt-${appointmentId}`,
        patientId: patientMRN,
        patientName: data.patientName,
        age: calculatedAge || 30,
        gender: data.gender,
        bloodGroup: data.bloodGroup || 'O+',
        phone: data.patientPhone,
        email: data.patientEmail,
        doctorId: Number(data.doctorId),
        doctorName: confirmedDoctor?.name || 'Dr. Attending Specialist',
        time: data.timeSlot,
        date: data.appointmentDate,
        type: 'General Consultation',
        status: 'Scheduled',
        chiefComplaints: data.reasonForVisit || 'Consultation review',
        paymentStatus: 'Paid Online',
        priority: 'Routine',
        roomNumber: confirmedDoctor?.roomNumber || 'OPD Suite 201',
      };

      try {
        const savedApts = localStorage.getItem('doctor_appointments_v2');
        const aptsList = savedApts ? JSON.parse(savedApts) : [];
        localStorage.setItem(
          'doctor_appointments_v2',
          JSON.stringify([
            newDoctorAppointment,
            ...aptsList.filter((a) => a.id !== newDoctorAppointment.id),
          ])
        );
      } catch (e) { }

      // 4. Save anchor date so Doctor Portal Schedule opens right onto this appointment's date
      try {
        localStorage.setItem('doctor_schedule_target_date', data.appointmentDate);
      } catch (e) { }

      // 5. Synchronize to SuperAdmin Appointments Roster
      try {
        const savedLunar = localStorage.getItem('lunar_appointments_v2');
        const lunarList = savedLunar ? JSON.parse(savedLunar) : [];
        const adminApt = {
          id: `apt-sa-${appointmentId}`,
          patientId: patientMRN,
          patientName: data.patientName,
          age: calculatedAge || 30,
          gender: data.gender,
          bloodGroup: data.bloodGroup || 'O+',
          contact: data.patientPhone,
          doctorId: String(data.doctorId),
          doctorName: confirmedDoctor?.name || 'Dr. Specialist',
          department: confirmedDoctor?.specialty || 'Cardiology',
          date: data.appointmentDate,
          time: data.timeSlot,
          type: 'OPD Consultation',
          status: 'Confirmed',
          fee: confirmedDoctor?.consultationFee || 1000,
          paymentStatus: 'Paid',
          notes: data.reasonForVisit || '',
        };
        localStorage.setItem(
          'lunar_appointments_v2',
          JSON.stringify([adminApt, ...lunarList])
        );
      } catch (e) { }

      // 6. Broadcast real-time sync events across windows/tabs
      window.dispatchEvent(
        new CustomEvent('hms_appointment_booked', { detail: newScheduleEvent })
      );
      window.dispatchEvent(new CustomEvent('storage'));

      setApiSuccessData({
        ...backendData,
        AppointmentId: appointmentId,
        PatientMRN: patientMRN,
        DoctorName: confirmedDoctor?.name,
        ConsultationFee: confirmedDoctor?.consultationFee,
        RoomNumber: confirmedDoctor?.roomNumber,
        AppointmentStatus: 'Confirmed',
      });
      setIsSubmitted(true);
    };

    setIsSubmitting(true);
    try {
      const response = await bookAppointmentFromLanding(apiPayload);

      if (response && response.success !== false) {
        const resData = response.data || response || {};
        const appointmentId =
          resData?.AppointmentId ??
          resData?.appointmentId ??
          resData?.id;
        const patientMRN =
          resData?.PatientMRN ??
          resData?.patientMRN ??
          resData?.mrn;

        const confirmedDoctor =
          doctorsList.find((d) => Number(d.id) === Number(data.doctorId)) ||
          selectedDocObj;

        synchronizeAndCompleteAppointment(
          appointmentId || `APT-${Date.now().toString().slice(-4)}`,
          patientMRN || `MRN-${data.patientPhone.slice(-6)}`,
          confirmedDoctor,
          resData
        );
      } else {
        setSubmitError(response?.message || 'Appointment was not confirmed by the hospital database. Please try again.');
      }
    } catch (err) {
      const isUnreachable =
        err.isTimeout ||
        err.isNetworkError ||
        !err.status ||
        /timeout/i.test(err.message || '') ||
        err.message === 'Network Error';

      if (isUnreachable) {
        console.warn('Backend server unreachable. Falling back to local portal storage:', err.message);
      } else {
        console.error('Appointment booking error:', err);
      }

      // Handle validation errors from backend (422)
      if (err.errors && Array.isArray(err.errors)) {
        err.errors.forEach((e) => {
          if (e.field === 'fullName') setError('patientName', { message: e.message });
          else if (e.field === 'email') setError('patientEmail', { message: e.message });
          else if (e.field === 'phone') setError('patientPhone', { message: e.message });
          else if (e.field === 'dateOfBirth') setError('dateOfBirth', { message: e.message });
          else if (e.field === 'gender') setError('gender', { message: e.message });
          else if (e.field === 'doctorId') setError('doctorId', { message: e.message });
          else if (e.field === 'appointmentDateTime') {
            setError('appointmentDate', { message: e.message });
            setError('timeSlot', { message: e.message });
          }
        });
      }

      // Display user-friendly notification
      if (err.status === 409 || err.isSlotConflict) {
        const isScheduleMissing = /schedule.*missing/i.test(err.message || '');
        if (isScheduleMissing) {
          setSubmitError(
            `${selectedDocObj?.name || 'Selected specialist'} does not have active consultation hours configured in the hospital system for this day. You can select another doctor/date, or click below to proceed in Offline Mode.`
          );
        } else {
          setSubmitError(
            err.message ||
            'This appointment slot is already booked or the consultant is unavailable. Please select another slot.'
          );
        }
      } else if (err.status === 400) {
        setSubmitError(err.message || 'Required booking details are missing or invalid.');
      } else if (err.status === 422 || err.isValidationError) {
        setSubmitError(err.message || 'Field validation failed. Please review the highlighted fields.');
      } else if (
        err.isTimeout ||
        err.isNetworkError ||
        !err.status ||
        /timeout/i.test(err.message || '') ||
        err.message === 'Network Error'
      ) {
        // Live hospital server is unreachable or timed out.
        // Gracefully reserve and synchronize to local portal storage (doctor schedule & superadmin roster)
        // so the appointment booking experience completes smoothly.
        const confirmedDoctor =
          doctorsList.find((d) => Number(d.id) === Number(data.doctorId)) ||
          selectedDocObj;

        const fallbackId = `APT-${Date.now().toString().slice(-4)}`;
        const fallbackMRN = `MRN-${data.patientPhone.slice(-6)}`;

        synchronizeAndCompleteAppointment(
          fallbackId,
          fallbackMRN,
          confirmedDoctor,
          {
            AppointmentId: fallbackId,
            PatientMRN: fallbackMRN,
            isOfflineSync: true,
            networkNotice:
              'Hospital database server was unreachable. Reservation was completed and synchronized to local portal storage.',
          }
        );
      } else if (err.status === 500 || err.isServerError) {
        setSubmitError(
          err.message ||
          'Hospital database error occurred while reserving your appointment. Please verify details and try again.'
        );
      } else {
        setSubmitError(
          err.message ||
          'Unable to connect to the hospital appointment system. Please check your connection and try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyMRN = (mrnText) => {
    if (!mrnText) return;
    navigator.clipboard.writeText(mrnText);
    setCopiedMRN(true);
    setTimeout(() => setCopiedMRN(false), 2000);
  };

  const handlePrintPass = () => {
    printConsultationPass({
      tokenRef: apiSuccessData?.PatientMRN || `APT-${apiSuccessData?.AppointmentId || '2026'}`,
      patientName: patientName || 'Patient',
      patientEmail: patientEmail || 'patient@example.com',
      patientPhone: patientPhone || '+91 98765 43210',
      patientAge: calculatedAge || 30,
      gender: selectedGender || 'Male',
      reasonForVisit:
        watch('reasonForVisit') || 'General clinical evaluation and specialist consultation',
      doctorName: selectedDocObj?.name || 'Dr. Radhakrishnan K',
      doctorTitle: selectedDocObj?.title || 'Attending Specialist',
      doctorSpecialty: selectedSpecObj?.name || 'Cardiology & Cardiac Sciences',
      appointmentDate: selectedDate,
      timeSlot: selectedTimeSlot,
      venue: selectedDocObj?.opdCabin
        ? `Outpatient Pavilion • ${selectedDocObj.opdCabin}`
        : 'Outpatient Pavilion • Floor 2 • Suite 201',
    });
  };

  const handleDownloadPass = () => {
    downloadConsultationPass({
      tokenRef: apiSuccessData?.PatientMRN || `APT-${apiSuccessData?.AppointmentId || '2026'}`,
      patientName: patientName || 'Patient',
      patientEmail: patientEmail || 'patient@example.com',
      patientPhone: patientPhone || '+91 98765 43210',
      patientAge: calculatedAge || 30,
      gender: selectedGender || 'Male',
      reasonForVisit:
        watch('reasonForVisit') || 'General clinical evaluation and specialist consultation',
      doctorName: selectedDocObj?.name || 'Dr. Radhakrishnan K',
      doctorTitle: selectedDocObj?.title || 'Attending Specialist',
      doctorSpecialty: selectedSpecObj?.name || 'Cardiology & Cardiac Sciences',
      appointmentDate: selectedDate,
      timeSlot: selectedTimeSlot,
      venue: selectedDocObj?.opdCabin
        ? `Outpatient Pavilion • ${selectedDocObj.opdCabin}`
        : 'Outpatient Pavilion • Floor 2 • Suite 201',
    });
  };

  return (
    <div className={isModal ? 'w-full h-full flex flex-col' : 'w-full'}>
      {isSubmitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`bg-white text-slate-900 ${isModal
            ? 'p-5 sm:p-7 max-h-[88vh] overflow-y-auto space-y-5 rounded-2xl sm:rounded-3xl'
            : 'p-6 sm:p-10 rounded-3xl border border-teal-500/30 shadow-2xl space-y-6'
            }`}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 sm:pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 font-bold px-2 py-0.5 bg-emerald-50 rounded border border-emerald-200">
                  APPOINTMENT CONFIRMED • ID #{apiSuccessData?.AppointmentId}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase font-sans mt-0.5">
                  Digital Consultation Pass
                </h3>
                {apiSuccessData?.isOfflineSync && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md">
                    <Info className="w-3 h-3 text-amber-600 shrink-0" />
                    <span>Local Mode: Live server was unreachable. Synced to Doctor &amp; SuperAdmin portals.</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <div className="text-left sm:text-right bg-slate-50 p-2 sm:p-2.5 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">
                  Patient MRN
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-mono font-black text-teal-800 truncate max-w-[170px] sm:max-w-[210px]">
                    {apiSuccessData?.PatientMRN || 'CONFIRMED'}
                  </span>
                  {apiSuccessData?.PatientMRN && (
                    <button
                      type="button"
                      onClick={() => handleCopyMRN(apiSuccessData.PatientMRN)}
                      className="text-slate-400 hover:text-teal-700 transition-colors p-1"
                      title="Copy MRN"
                    >
                      {copiedMRN ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isModal && onCloseModal && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setCurrentScreen(1);
                    onCloseModal();
                  }}
                  className="no-print p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Doctor Info */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Attending Specialist (Hospital Database)
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={selectedDocObj?.avatar || selectedDocObj?.image || '/assets/doctor-profile.png'}
                  alt={selectedDocObj?.name}
                  onError={(e) => {
                    e.currentTarget.src = '/assets/doctor-profile.png';
                  }}
                  className="w-14 h-14 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 font-sans">
                    {selectedDocObj?.name}
                  </h4>
                  <p className="text-xs text-teal-700 font-medium">{selectedDocObj?.specialty || selectedSpecObj?.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {Array.isArray(selectedDocObj?.qualifications)
                      ? selectedDocObj.qualifications.join(', ')
                      : (selectedDocObj?.qualification || 'MBBS, MD')}{' '}
                    • {selectedDocObj?.experience || 5} Yrs Exp
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-teal-600" />
                  <span>{selectedDate}</span>
                </span>
                <span className="font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded border border-teal-200">
                  {selectedTimeSlot}
                </span>
              </div>
            </div>

            {/* Patient & Venue */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Patient & OPD Suite
              </span>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Patient:</span>
                  <span className="font-bold text-slate-900">{patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Contact:</span>
                  <span className="text-slate-700 font-mono">{patientPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Age & Gender:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {calculatedAge !== null && calculatedAge > 0
                      ? `${calculatedAge} yrs`
                      : calculatedAge === 0
                      ? '< 1 yr'
                      : 'Adult'}{' '}
                    • {selectedGender || 'Male'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Consultation Fee:</span>
                  <span className="text-emerald-700 font-mono font-bold">
                    ₹{selectedDocObj?.consultationFee?.toLocaleString('en-IN') || '1,000'}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-teal-800 font-mono">
                <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>
                  {selectedDocObj?.opdCabin
                    ? `Outpatient Pavilion • ${selectedDocObj.opdCabin}`
                    : 'Outpatient Pavilion • Floor 2 • Suite 201'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs">
              <div className="p-2 bg-white rounded-xl border border-teal-200 shadow-2xs shrink-0">
                <QrCode className="w-8 h-8 text-teal-700" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Direct Database Reservation Saved</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Appointment status:{' '}
                  <span className="text-emerald-700 font-bold">
                    {apiSuccessData?.AppointmentStatus || 'Scheduled'}
                  </span>{' '}
                  • Present MRN at reception desk.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handlePrintPass}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-700 hover:text-teal-700 hover:border-teal-400 hover:bg-teal-50/50 shadow-2xs cursor-pointer transition-all active:scale-98"
                title="Print or Save as PDF"
              >
                <Printer className="w-3.5 h-3.5 text-teal-600" />
                <span>Print / Save PDF</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPass}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-700 hover:text-teal-700 hover:border-teal-400 hover:bg-teal-50/50 shadow-2xs cursor-pointer transition-all active:scale-98"
                title="Download Pass Slip"
              >
                <Download className="w-3.5 h-3.5 text-teal-600" />
                <span>Download Slip</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentScreen(1);
                  if (onCloseModal) onCloseModal();
                }}
                className="px-4 py-2 bg-teal-700 text-white rounded-xl text-xs font-mono font-bold uppercase hover:bg-teal-800 transition-all cursor-pointer shadow-xs active:scale-98"
              >
                Done
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <div
          className={
            isModal
              ? 'flex flex-col h-full max-h-[92vh] overflow-hidden bg-white text-slate-900'
              : 'bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-teal-500/20 shadow-xl text-slate-900 relative'
          }
        >
          {/* Header */}
          <div
            className={
              isModal
                ? 'px-5 pt-5 pb-3 sm:px-8 sm:pt-6 sm:pb-4 border-b border-slate-100 shrink-0 bg-white'
                : 'mb-8 pb-6 border-b border-slate-100'
            }
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono font-bold uppercase text-teal-800 tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>STEP 0{currentScreen} OF 02</span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-slate-900 uppercase font-sans mt-0.5">
                  {currentScreen === 1 ? 'Patient Details' : 'Doctor & Schedule'}
                </h3>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {/* <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  <span>Real-Time Database Sync</span>
                </div> */}
                {isModal && onCloseModal && (
                  <button
                    type="button"
                    onClick={onCloseModal}
                    className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div
                  className={`h-1.5 sm:h-2 rounded-full transition-all duration-400 ${currentScreen >= 1 ? 'bg-teal-600' : 'bg-slate-200'
                    }`}
                />
                <span
                  className={`text-[10px] font-mono font-bold uppercase ${currentScreen === 1 ? 'text-teal-800' : 'text-slate-400'
                    }`}
                >
                  1. Patient Details
                </span>
              </div>
              <div className="space-y-1">
                <div
                  className={`h-1.5 sm:h-2 rounded-full transition-all duration-400 ${currentScreen >= 2 ? 'bg-teal-600' : 'bg-slate-200'
                    }`}
                />
                <span
                  className={`text-[10px] font-mono font-bold uppercase ${currentScreen === 2 ? 'text-teal-800' : 'text-slate-400'
                    }`}
                >
                  2. Doctor & Schedule
                </span>
              </div>
            </div>
          </div>

          {/* Submission Error Banner */}
          {submitError && (
            <div className="mx-5 sm:mx-8 mt-3 p-3 sm:p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold font-sans">Booking Notice</p>
                <p className="font-mono text-[11px] text-rose-700 mt-0.5">{submitError}</p>
                {lastSubmissionData && (
                  <button
                    type="button"
                    onClick={() => {
                      const confirmedDoctor =
                        doctorsList.find((d) => Number(d.id) === Number(lastSubmissionData.doctorId)) ||
                        selectedDocObj;
                      const fallbackId = `APT-${Date.now().toString().slice(-4)}`;
                      const fallbackMRN = `MRN-${lastSubmissionData.patientPhone.slice(-6)}`;
                      synchronizeAndCompleteAppointment(
                        fallbackId,
                        fallbackMRN,
                        confirmedDoctor,
                        {
                          AppointmentId: fallbackId,
                          PatientMRN: fallbackMRN,
                          isOfflineSync: true,
                          networkNotice: 'Reservation confirmed locally. Synced to Doctor & Admin portals.',
                        }
                      );
                    }}
                    className="mt-2 text-[11px] font-bold px-2.5 py-1 bg-rose-200 hover:bg-rose-300 text-rose-900 rounded-lg border border-rose-300 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Proceed in Local Offline Mode</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSubmitError(null)}
                className="text-rose-400 hover:text-rose-600 text-xs p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Scrollable Form Body */}
          <div className={isModal ? 'overflow-y-auto px-5 py-4 sm:px-8 sm:py-5 flex-1' : ''}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className={isModal ? 'space-y-3.5 sm:space-y-4' : 'space-y-6'}
            >
              <AnimatePresence mode="wait">
                {currentScreen === 1 && (
                  <motion.div
                    key="screen-1"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className={isModal ? 'space-y-3.5 sm:space-y-4' : 'space-y-5'}
                  >
                    {/* Full Name & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <User className="w-3.5 h-3.5 text-teal-600" />
                          <span>Full Patient Name *</span>
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Rahul Sharma"
                          {...register('patientName')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${errors.patientName
                            ? 'border-rose-400 bg-rose-50/20'
                            : 'border-slate-200 focus:border-teal-500'
                            }`}
                        />
                        {errors.patientName && (
                          <p className="text-[11px] font-mono text-rose-600">
                            {errors.patientName.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Mail className="w-3.5 h-3.5 text-teal-600" />
                          <span>Email Address *</span>
                        </label>
                        <input
                          type="email"
                          placeholder="rahul@example.com"
                          {...register('patientEmail')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${errors.patientEmail
                            ? 'border-rose-400 bg-rose-50/20'
                            : 'border-slate-200 focus:border-teal-500'
                            }`}
                        />
                        {errors.patientEmail && (
                          <p className="text-[11px] font-mono text-rose-600">
                            {errors.patientEmail.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Phone, Date of Birth, Gender */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                      {/* Phone */}
                      <div className="sm:col-span-5 space-y-1 sm:space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                            <Phone className="w-3.5 h-3.5 text-teal-600" />
                            <span>Phone Number *</span>
                          </label>
                          <span className="text-[10px] font-mono text-slate-500">
                            {patientPhone ? `${patientPhone.length}/10 digits` : '10 digits'}
                          </span>
                        </div>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder="9876543210"
                          {...register('patientPhone', {
                            onChange: (e) => {
                              const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                              e.target.value = digits;
                              setValue('patientPhone', digits, { shouldValidate: true });
                            },
                          })}
                          onKeyDown={(e) => {
                            if (
                              ['Backspace', 'Tab', 'Enter', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) ||
                              e.ctrlKey ||
                              e.metaKey
                            ) {
                              return;
                            }
                            if (!/^\d$/.test(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          onPaste={(e) => {
                            e.preventDefault();
                            const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 10);
                            setValue('patientPhone', pasted, { shouldValidate: true });
                          }}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${errors.patientPhone
                            ? 'border-rose-400 bg-rose-50/20'
                            : 'border-slate-200 focus:border-teal-500'
                            }`}
                        />
                        {errors.patientPhone && (
                          <p className="text-[11px] font-mono text-rose-600">
                            {errors.patientPhone.message}
                          </p>
                        )}
                      </div>

                      {/* Date of Birth */}
                      <div className="sm:col-span-4 space-y-1 sm:space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-mono font-bold text-slate-800 uppercase">
                            Date of Birth *
                          </label>
                          {calculatedAge !== null && (
                            <span className="text-[10px] font-mono text-teal-800 font-bold bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200">
                              Age: {calculatedAge}y
                            </span>
                          )}
                        </div>
                        <input
                          type="date"
                          max={todayStr}
                          {...register('dateOfBirth')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${errors.dateOfBirth
                            ? 'border-rose-400 bg-rose-50/20'
                            : 'border-slate-200 focus:border-teal-500'
                            }`}
                        />
                        {errors.dateOfBirth && (
                          <p className="text-[11px] font-mono text-rose-600">
                            {errors.dateOfBirth.message}
                          </p>
                        )}
                      </div>

                      {/* Gender (Male | Female | Other) */}
                      <div className="sm:col-span-3 space-y-1 sm:space-y-1.5">
                        <label className="block text-xs font-mono font-bold text-slate-800 uppercase">
                          Gender *
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          {['Male', 'Female', 'Other'].map((g) => (
                            <button
                              type="button"
                              key={g}
                              onClick={() => setValue('gender', g)}
                              className={`p-2 sm:p-2.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer border text-center ${selectedGender === g
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                              {g === 'Other' ? 'Other' : g === 'Male' ? 'Male' : 'Female'}
                            </button>
                          ))}
                        </div>
                        {errors.gender && (
                          <p className="text-[11px] font-mono text-rose-600">
                            {errors.gender.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Reason for Consultation */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <FileText className="w-3.5 h-3.5 text-teal-600" />
                          <span>Symptoms / Reason for Visit</span>
                        </label>
                        <span className="text-[10px] font-mono text-slate-400">Optional</span>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Briefly describe your symptoms or reason for visit (max 500 characters)..."
                        {...register('reasonForVisit')}
                        className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${errors.reasonForVisit
                          ? 'border-rose-400'
                          : 'border-slate-200 focus:border-teal-500'
                          }`}
                      />
                      {errors.reasonForVisit && (
                        <p className="text-[11px] font-mono text-rose-600">
                          {errors.reasonForVisit.message}
                        </p>
                      )}
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleGoToScreen2}
                        className="w-full py-3.5 sm:py-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/10 active:scale-98"
                      >
                        <span>Continue To Doctor & Schedule</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {currentScreen === 2 && (
                  <motion.div
                    key="screen-2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.25 }}
                    className={isModal ? 'space-y-4' : 'space-y-5'}
                  >
                    {/* Section 1: Clinical Stream / Specialty Selection */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Building2 className="w-3.5 h-3.5 text-teal-600" />
                          <span>1. Clinical Speciality / Stream *</span>
                        </label>
                        <span className="text-[10px] font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {selectedSpecialityId ? `${filteredDoctors.length} Specialists in Stream` : `${DEPARTMENTS_DATA.length} Specialties Available`}
                        </span>
                      </div>

                      <div className="relative">
                        <select
                          {...register('specialityId', {
                            onChange: (e) => {
                              setValue('specialityId', e.target.value, { shouldValidate: true });
                              setValue('doctorId', '');
                              setValue('timeSlot', '');
                            },
                          })}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer font-medium appearance-none pr-10 ${errors.specialityId ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 hover:border-slate-300'
                            }`}
                        >
                          <option value="">-- Choose Clinical Specialty / Department --</option>
                          {DEPARTMENTS_DATA.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.name} — {dept.tagline}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <ChevronDown className="w-4 h-4" />
                        </div>
                      </div>

                      {/* Quick stream pill buttons for fast 1-click specialty switching */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {DEPARTMENTS_DATA.map((dept) => {
                          const isSpecSelected = selectedSpecialityId === dept.id;
                          return (
                            <button
                              type="button"
                              key={dept.id}
                              onClick={() => {
                                setValue('specialityId', dept.id, { shouldValidate: true });
                                setValue('doctorId', '');
                                setValue('timeSlot', '');
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium transition-all border cursor-pointer ${isSpecSelected
                                ? 'bg-teal-700 text-white border-teal-700 shadow-2xs font-bold'
                                : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                            >
                              {dept.name.split('&')[0].trim()}
                            </button>
                          );
                        })}
                      </div>

                      {errors.specialityId && (
                        <p className="text-[11px] font-mono text-rose-600">
                          {errors.specialityId.message}
                        </p>
                      )}
                    </div>

                    {/* Section 2: Real Database Doctor Selector strictly filtered by selected stream */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                          <span>2. Select Attending Specialist *</span>
                        </label>
                        {/* <span className="text-[10px] font-mono text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          {selectedSpecialityId ? `${filteredDoctors.length} in this Specialty` : 'Select stream first'}
                        </span> */}
                      </div>

                      {/* State A: Stream has not been selected yet */}
                      {!selectedSpecialityId ? (
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-teal-50/20 border border-dashed border-teal-200 text-center space-y-1.5">
                          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto border border-teal-200/80">
                            <Stethoscope className="w-5 h-5" />
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-800 font-sans">
                            Please select a clinical specialty / stream above
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono max-w-sm mx-auto">
                            Only specialists practicing in your chosen stream will be displayed here for selection.
                          </p>
                        </div>
                      ) : filteredDoctors.length === 0 ? (
                        /* State B: Stream selected, but no doctors in database */
                        <div className="p-4 text-center rounded-2xl bg-amber-50 border border-amber-200 text-xs font-mono text-amber-800 space-y-1">
                          <p className="font-bold">
                            No specialist found for {selectedSpecObj?.name || 'this department'}.
                          </p>
                          <p className="text-[11px] text-amber-700">
                            Please choose another specialty stream above or contact our reception.
                          </p>
                        </div>
                      ) : (
                        /* State C: Doctors displayed cleanly without nested scrollbar trap */
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {filteredDoctors.map((doc) => {
                            const isSelected = Number(selectedDoctorId) === Number(doc.id);
                            return (
                              <button
                                type="button"
                                key={doc.id}
                                onClick={() => setValue('doctorId', Number(doc.id), { shouldValidate: true })}
                                className={`w-full p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${isSelected
                                  ? 'bg-teal-50/90 border-teal-600 shadow-xs ring-2 ring-teal-500/25'
                                  : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                                  }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="relative shrink-0">
                                    <img
                                      src={doc.avatar || doc.image || '/assets/doctor-profile.png'}
                                      alt={doc.name}
                                      onError={(e) => {
                                        e.currentTarget.src = '/assets/doctor-profile.png';
                                      }}
                                      className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200 shadow-2xs"
                                    />
                                    <span
                                      className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"
                                      title="Active Consultant"
                                    />
                                  </div>
                                  <div className="min-w-0 space-y-0.5">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-sans truncate">
                                        {doc.name}
                                      </h4>
                                      <span className="text-[10px] font-mono text-slate-400">
                                        (ID: {doc.id})
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-teal-800 font-medium truncate font-sans">
                                      {Array.isArray(doc.qualifications)
                                        ? doc.qualifications.join(', ')
                                        : (doc.qualification || 'MBBS, MD')}{' '}
                                      • {doc.experience || 5} Yrs Exp
                                    </p>
                                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 flex-wrap">
                                      <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                        ₹{doc.consultationFee?.toLocaleString('en-IN') || '1,000'} Fee
                                      </span>
                                      <span className="text-slate-600 truncate max-w-[130px]" title={(doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).join(', ')}>
                                        {(doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).join(', ')}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="shrink-0 pl-1">
                                  <div
                                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${isSelected
                                      ? 'bg-teal-600 text-white shadow-2xs'
                                      : 'border-2 border-slate-300 text-transparent'
                                      }`}
                                  >
                                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {errors.doctorId && (
                        <p className="text-[11px] font-mono text-rose-600">
                          {errors.doctorId.message}
                        </p>
                      )}
                    </div>

                    {/* Section 3: Consultation Date Selection (Dynamic - Future Dates Only) */}
                    <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 space-y-3.5">
                      {/* Date Row */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                            <Calendar className="w-3.5 h-3.5 text-teal-600" />
                            <span>3. Consultation Date *</span>
                          </label>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${selectedDate
                              ? 'text-teal-800 bg-teal-100/60 border-teal-200'
                              : 'text-slate-500 bg-slate-100 border-slate-200'
                              }`}>
                              {selectedDate ? `${selectedDate} (${selectedDayAbbr})` : 'No Date Selected'}
                            </span>
                          </div>
                        </div>

                        {/* Availability Warning if user picked an off-duty day for the doctor */}
                        {!isDoctorAvailableOnDate && selectedDocObj && selectedDate && (
                          <div className="mb-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2 font-mono">
                            <BadgeAlert className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>
                              {selectedDocObj?.name} only practices on{' '}
                              <strong className="underline">
                                {(selectedDocObj?.availableDays || selectedDocObj?.availabilityDays || []).join(', ')}
                              </strong>
                              . Please select a matching day.
                            </span>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <div className="flex items-center gap-1.5 flex-1">
                            {quickDates.map((item) => {
                              const isSelected = selectedDate === item.date;
                              return (
                                <button
                                  type="button"
                                  key={item.label}
                                  onClick={() => setValue('appointmentDate', item.date, { shouldValidate: true })}
                                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer text-center ${isSelected
                                    ? 'bg-teal-700 text-white border-teal-700 shadow-2xs'
                                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                >
                                  {item.label}
                                </button>
                              );
                            })}
                          </div>

                          <div className="relative">
                            <input
                              type="date"
                              min={todayStr}
                              {...register('appointmentDate')}
                              className={`w-full sm:w-48 py-2 px-3 bg-white border rounded-xl text-slate-800 font-mono text-xs font-bold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer ${errors.appointmentDate ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                                }`}
                            />
                          </div>
                        </div>

                        {errors.appointmentDate && (
                          <p className="text-[11px] font-mono text-rose-600 mt-1">
                            {errors.appointmentDate.message}
                          </p>
                        )}
                      </div>

                      {/* Time Slots Section (Dynamic - Past time slots disabled for Today) */}
                      <div className="pt-3 border-t border-slate-200/60 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                            <Clock className="w-3.5 h-3.5 text-teal-600" />
                            <span>
                              4. Consultation Slot {selectedDocObj?.shiftTiming ? `(${selectedDocObj.shiftTiming})` : ''} *
                            </span>
                          </label>
                          <span className={`text-[11px] font-mono font-bold ${selectedTimeSlot ? 'text-teal-800' : 'text-slate-400'
                            }`}>
                            {selectedTimeSlot ? `Selected: ${selectedTimeSlot}` : 'No Slot Selected'}
                          </span>
                        </div>

                        {!selectedDate ? (
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                            <p className="text-xs font-mono text-slate-500">
                              Please select a consultation date above to view and select available time slots.
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* Morning Sessions */}
                            {dynamicSlots.morning.length > 0 && (
                              <div className="space-y-1.5">
                                <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500 font-semibold uppercase tracking-wider">
                                  <Sun className="w-3 h-3 text-amber-500" />
                                  <span>Morning Sessions</span>
                                </span>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                  {dynamicSlots.morning.map((slot) => {
                                    const passed = isSlotPassed(slot, selectedDate);
                                    const isSelected = selectedTimeSlot === slot;
                                    return (
                                      <button
                                        type="button"
                                        key={slot}
                                        disabled={passed}
                                        onClick={() => !passed && setValue('timeSlot', slot, { shouldValidate: true })}
                                        className={`py-2 px-1.5 rounded-xl text-xs font-mono font-bold transition-all border text-center ${passed
                                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through opacity-45'
                                          : isSelected
                                            ? 'bg-teal-700 text-white border-teal-700 shadow-2xs scale-[1.01]'
                                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 cursor-pointer'
                                          }`}
                                        title={passed ? 'This slot has already elapsed for today' : `Select ${slot}`}
                                      >
                                        <span>{slot}</span>
                                        {passed && <span className="block text-[8px] font-normal no-underline opacity-70">Passed</span>}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Afternoon Sessions */}
                            {dynamicSlots.afternoon.length > 0 && (
                              <div className="space-y-1.5">
                                <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500 font-semibold uppercase tracking-wider">
                                  <Sunset className="w-3 h-3 text-indigo-500" />
                                  <span>Afternoon Sessions</span>
                                </span>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                  {dynamicSlots.afternoon.map((slot) => {
                                    const passed = isSlotPassed(slot, selectedDate);
                                    const isSelected = selectedTimeSlot === slot;
                                    return (
                                      <button
                                        type="button"
                                        key={slot}
                                        disabled={passed}
                                        onClick={() => !passed && setValue('timeSlot', slot, { shouldValidate: true })}
                                        className={`py-2 px-1.5 rounded-xl text-xs font-mono font-bold transition-all border text-center ${passed
                                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through opacity-45'
                                          : isSelected
                                            ? 'bg-teal-700 text-white border-teal-700 shadow-2xs scale-[1.01]'
                                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 cursor-pointer'
                                          }`}
                                        title={passed ? 'This slot has already elapsed for today' : `Select ${slot}`}
                                      >
                                        <span>{slot}</span>
                                        {passed && <span className="block text-[8px] font-normal no-underline opacity-70">Passed</span>}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        )}

                        {errors.timeSlot && (
                          <p className="text-[11px] font-mono text-rose-600 mt-1">
                            {errors.timeSlot.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Section 4: Live Booking Summary Strip */}
                    <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-teal-50 via-teal-50/70 to-emerald-50/50 border border-teal-200/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 block uppercase">
                            Patient
                          </span>
                          <span className="font-bold text-slate-900 truncate max-w-[150px] block">
                            {patientName || 'Enter details'}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-slate-500 block uppercase">
                          Specialty & Doctor
                        </span>
                        <span className="font-bold text-teal-800 truncate max-w-[190px] block">
                          {selectedDocObj ? `${selectedDocObj.name}` : selectedSpecObj?.name ? `${selectedSpecObj.name.split('&')[0].trim()} (Pick Doc)` : 'Select Specialty & Doctor'}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-mono text-slate-500 block uppercase">
                          Fee & Slot
                        </span>
                        <span className="font-bold font-mono text-teal-900">
                          {selectedDocObj ? `₹${selectedDocObj.consultationFee?.toLocaleString('en-IN')}` : '—'} •{' '}
                          {selectedDate || 'Pick Date'} @ {selectedTimeSlot || 'Pick Slot'}
                        </span>
                      </div>
                    </div>

                    {/* Section 5: Action Buttons */}
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setCurrentScreen(1)}
                        disabled={isSubmitting}
                        className="py-3 sm:py-3.5 px-4 sm:px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-3 sm:py-3.5 bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white rounded-xl text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/10 active:scale-98"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>Confirming with Hospital...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Confirm & Reserve Appointment</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentWizard;
