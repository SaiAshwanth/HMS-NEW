import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Calendar,
  Clock,
  User,
  Search,
  Building2,
  Stethoscope,
  Sparkles,
  ShieldCheck,
  MapPin,
  FileText,
  X,
  Sun,
  Sunset,
  AlertCircle,
  Loader2,
  BadgeAlert,
  ClipboardList,
} from 'lucide-react';
import { fetchDepartments, fetchDoctorsBySpecialization, fetchSpecializations } from '../../services/specialityDoctorService.js';
import { doctorAvailabilityService } from '../../services/doctorAvailabilityService.js';
import { extractApiError } from '../../portals/superadmin/context/HMSContext.jsx';
import { formatPersonName, formatDoctorDisplayName } from '../../utils/format.jsx';
import { Autocomplete } from '../../portals/superadmin/components/Autocomplete.jsx';

// "Mon,Tue" | ["Mon","Tue"] | availability rows ({ DayOfWeek: "Monday" }) -> "Mon, Tue"
const workingDaysText = (days) => {
  const list = Array.isArray(days) ? days : typeof days === 'string' ? days.split(',') : [];
  return list
    .map((d) => String(typeof d === 'object' ? d?.DayOfWeek ?? d?.dayOfWeek ?? '' : d).trim().slice(0, 3))
    .filter(Boolean)
    .join(', ');
};
const doctorDays = (doc) => workingDaysText(doc?.AvailableDays ?? doc?.raw?.availableDays ?? doc?.raw?.AvailableDays);
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// One doctor row in the searchable doctor dropdown: photo, name, credentials, fee and the week's working days
const DoctorOption = ({ doc, isSelected }) => {
  const raw = doc.raw || {};
  const qualification = raw.QualificationDegree || raw.qualificationDegree || raw.Qualification || raw.qualification;
  const exp = raw.YearsOfExperience ?? raw.yearsOfExperience;
  const days = doctorDays(doc).split(', ').filter(Boolean);
  return (
    <div className="flex items-center gap-3 py-0.5">
      <img src="/assets/doctor-profile.png" alt="" className="w-9 h-9 rounded-lg object-cover object-top border border-slate-200 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[13px] truncate ${isSelected ? 'font-bold text-teal-900' : 'font-semibold text-slate-900'}`}>
            {formatDoctorDisplayName(doc.DoctorName)}
          </span>
          {doc.ConsultationFee != null && (
            <span className="shrink-0 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
              ₹{Number(doc.ConsultationFee).toLocaleString('en-IN')}
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-500 truncate">
          {[qualification, exp != null && `${exp} Yrs Exp`].filter(Boolean).join(' • ') || 'Specialist'}
        </p>
        {days.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {WEEK.map((d) => (
              <span
                key={d}
                className={`text-[9px] font-mono font-bold px-1.5 py-px rounded ${
                  days.includes(d) ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-300'
                }`}
              >
                {d}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Book Appointment popup shared by the Admin and Super Admin portals. Same look and two-step flow as the
// landing page wizard (features/appointments/components/AppointmentWizard.jsx), per the Booking APIs PDF (16 Nov):
// a registered patient is picked by search, then speciality -> doctor -> working days -> slots -> book.
// Specialities, doctors, availability and slots are shared APIs; each portal passes in its own:
//   searchPatients(query) -> Promise<patient[]>   (normalized: PatientId, name, mrn, phone, gender, age, isGuest)
//   bookAppointment({ doctorId, patientId, appointmentDateTime, appointmentType, reason }) -> Promise<{ AppointmentId, Message }>
//   onBooked(), showToast(title, message, type), logAudit(category, action, details)
// Optional initialPatient (same normalized shape): opened from a Patient Management row, step 1 opens with the
// patient filled in and fixed (no search, no Change); type, reason and step 2 follow the normal flow.

const APPOINTMENT_TYPES = ['OPD', 'Follow Up', 'Video Consultation', 'Emergency'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Local dates/times (toISOString would shift the day across UTC)
const pad = (n) => String(n).padStart(2, '0');
const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return localDate(d);
};
// "2026-11-17" -> "Tue, 17 Nov 2026"
const fmtDate = (ymd) =>
  ymd ? new Date(`${ymd}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : 'Select date';
// "14:30" -> "02:30 PM", the way the landing page shows slots
const to12h = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${pad(((h + 11) % 12) + 1)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
};

// Shared class strings, copied from the landing wizard
const labelCls = 'flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase';
const inputCls = (err) =>
  `w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
    err ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500'
  }`;
const chipCls = (selected) =>
  `py-2 px-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border text-center ${
    selected ? 'bg-teal-700 text-white border-teal-700 shadow-2xs scale-[1.01]' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
  }`;

// A list failed to load: say which one, and for a server fault (5xx) that it's on the server's side
const listLoadError = (what, err) =>
  err?.status >= 500
    ? `Could not load the ${what}: the server ran into an error ("${err.message}"). Please try again; if it keeps happening, tell the backend team.`
    : `Could not load the ${what}. ${err?.message || 'Please try again.'}`;

// Load-error box with a Try again button, styled like the landing page's notices
const ListError = ({ message, onRetry }) => (
  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
    <p className="flex-1 font-mono text-[11px] leading-relaxed">{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-[11px] font-mono font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
    >
      Try again
    </button>
  </div>
);

const InfoRow = ({ label, children }) => (
  <div className="flex justify-between gap-3">
    <span className="text-slate-400 font-mono">{label}</span>
    <span className="font-bold text-slate-900 text-right">{children}</span>
  </div>
);

export const BookAppointmentModal = ({
  isOpen,
  onClose,
  searchPatients,
  bookAppointment,
  onBooked,
  showToast,
  logAudit,
  initialPatient = null,
  // Reschedule mode: the appointment being moved + onReschedule(id, "YYYY-MM-DDTHH:mm").
  // Step 1 (patient, type, reason) and the speciality/doctor are filled in and locked; only date and slot change.
  rescheduleAppointment = null,
  onReschedule,
}) => {
  const [screen, setScreen] = useState(1);
  const locked = Boolean(rescheduleAppointment);
  const lockedDoctorId = locked ? String(rescheduleAppointment.doctorId ?? rescheduleAppointment.DoctorId ?? '') : '';
  // The appointment's current date and time (local), shown on step 2 and marked "Current" in the slots
  const currentAt = locked ? new Date(rescheduleAppointment.appointmentDateTime || '') : null;
  const currentDate = currentAt && !Number.isNaN(currentAt.getTime()) ? localDate(currentAt) : '';
  const currentTime = currentDate ? localTime(currentAt) : '';

  // Step 1: patient (registered, picked by search) + visit details
  const [patientSearch, setPatientSearch] = useState('');
  const [patientResults, setPatientResults] = useState([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  // Fast search: the first 100 patients are loaded when the popup opens and matched locally on every keystroke;
  // the server search still runs (debounced) for anyone beyond them, and its answers are cached per query.
  const [preloadedPatients, setPreloadedPatients] = useState([]);
  const searchCache = useRef(new Map());
  const [patient, setPatient] = useState(null);
  const [appointmentType, setAppointmentType] = useState('OPD');
  const [reason, setReason] = useState('');
  const [patientError, setPatientError] = useState('');

  // Step 2: speciality, doctor, date, slot
  const [specialities, setSpecialities] = useState([]);
  const [speciality, setSpeciality] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorId, setDoctorId] = useState('');
  const [workingDays, setWorkingDays] = useState([]);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsMessage, setSlotsMessage] = useState('');
  const [slot, setSlot] = useState('');
  const [slotsVersion, setSlotsVersion] = useState(0); // bump to reload slots after a 409

  // Load errors for the speciality / doctor lists show on step 2 with Try again; submitError is for the booking itself
  const [loadingSpecialities, setLoadingSpecialities] = useState(false);
  const [specialitiesError, setSpecialitiesError] = useState('');
  const [doctorsError, setDoctorsError] = useState('');
  const [listsVersion, setListsVersion] = useState(0); // bump to reload the lists
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null); // booking result for the confirmation pass
  const loadedSpecialitiesVersionRef = useRef(-1);

  const today = localDate();
  const quickDates = [
    { label: 'Today', date: today },
    { label: 'Tomorrow', date: addDays(1) },
    { label: 'In 2 Days', date: addDays(2) },
  ];
  const selectedDoctor = doctors.find((d) => String(d.DoctorId) === String(doctorId));
  const doctorRaw = selectedDoctor?.raw || {};
  const dayName = date ? DAY_NAMES[new Date(`${date}T00:00`).getDay()] : '';
  const worksThatDay =
    !date || workingDays.length === 0 || workingDays.some((w) => String(w.DayOfWeek ?? w.dayOfWeek).toLowerCase() === dayName.toLowerCase());
  const shift = date ? workingDays.find((w) => String(w.DayOfWeek ?? w.dayOfWeek).toLowerCase() === dayName.toLowerCase()) : null;
  // slots = [{ time: "HH:mm", available }]; booked ones are shown greyed out, not hidden
  const morningSlots = useMemo(() => slots.filter((s) => s.time < '12:00'), [slots]);
  const afternoonSlots = useMemo(() => slots.filter((s) => s.time >= '12:00'), [slots]);

  const reset = () => {
    setScreen(1);
    setPatientSearch('');
    setPatientResults([]);
    setPatient(null);
    setAppointmentType('OPD');
    setReason('');
    setPatientError('');
    setSpecialities([]);
    setSpeciality('');
    setDoctors([]);
    setDoctorId('');
    setWorkingDays([]);
    setDate('');
    setSlots([]);
    setSlotsMessage('');
    setSlot('');
    setSubmitError('');
    setSpecialitiesError('');
    setDoctorsError('');
    setConfirmed(null);
    loadedSpecialitiesVersionRef.current = -1;
  };

  const close = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  // Opened for a specific patient (Patient Management row): step 1 opens with the patient already filled in;
  // the user sets type and reason, then continues to Doctor & Schedule as usual
  useEffect(() => {
    if (!isOpen || !initialPatient) return;
    setPatient(initialPatient);
    setPatientError('');
    setScreen(1);
  }, [isOpen, initialPatient]);

  // Reschedule: fill step 1 and the speciality from the appointment being moved
  useEffect(() => {
    if (!isOpen || !rescheduleAppointment) return;
    const a = rescheduleAppointment;
    setPatient({
      PatientId: a.patientId ?? a.PatientId,
      name: a.patientName || a.PatientName || 'Patient',
      mrn: a.PatientMRN || a.patientMRN || a.mrn || '—',
      phone: a.PatientPhone || a.patientPhone || a.phone || '',
      age: a.PatientAge || a.patientAge || a.age,
      gender: a.PatientGender || a.patientGender || a.gender || '—',
    });
    setAppointmentType(a.appointmentType || a.AppointmentType || 'OPD');
    setReason(a.reason || a.Reason || '');
    setSpeciality(a.department && a.department !== 'General Outpatient' ? a.department : '');
    if (currentDate) setDate(currentDate >= localDate() ? currentDate : localDate());
    setScreen(1);
  }, [isOpen, rescheduleAppointment]);

  // Escape closes; the page behind doesn't scroll while open (as the landing modal does)
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = 'unset';
    };
  });

  // PDF step 1: specialities (GET /doctors/specializations), ONLY after patient is selected and Step 2 opens
  useEffect(() => {
    if (!isOpen || screen !== 2 || !patient) return;
    if (loadedSpecialitiesVersionRef.current === listsVersion && specialities.length > 0) return;

    let alive = true;
    setSpecialitiesError('');
    setLoadingSpecialities(true);
    fetchSpecializations()
      .then((list) => {
        if (!alive) return;
        setSpecialities(list);
        loadedSpecialitiesVersionRef.current = listsVersion;
      })
      .catch((err) => alive && setSpecialitiesError(listLoadError('specialities', err)))
      .finally(() => alive && setLoadingSpecialities(false));
    return () => {
      alive = false;
    };
  }, [isOpen, screen, patient, listsVersion, specialities.length]);

  // Preload once per opening (not needed when the patient is already fixed)
  useEffect(() => {
    if (!isOpen || locked || initialPatient) return;
    searchCache.current = new Map();
    searchPatients('', 100)
      .then((items) => setPreloadedPatients(items || []))
      .catch(() => setPreloadedPatients([]));
  }, [isOpen]);

  // Patient search: instant local matches, then the server's (GET .../patients?search=) 200 ms after typing stops
  useEffect(() => {
    const q = patientSearch.trim();
    if (!q || patient) {
      setPatientResults([]);
      setSearchingPatients(false);
      return;
    }
    const key = q.toLowerCase();
    const digits = key.replace(/\D/g, '');
    const local = preloadedPatients.filter(
      (p) =>
        [p.name, p.mrn, p.username, p.email].some((v) => String(v || '').toLowerCase().includes(key)) ||
        (digits.length >= 3 && String(p.phone || '').replace(/\D/g, '').includes(digits))
    );
    // server results first, then local ones the server didn't return (same patient shown once)
    const merge = (server) => {
      const ids = new Set(server.map((p) => String(p.PatientId)));
      return [...server, ...local.filter((p) => !ids.has(String(p.PatientId)))];
    };
    if (searchCache.current.has(key)) {
      setPatientResults(merge(searchCache.current.get(key)));
      setSearchingPatients(false);
      return;
    }
    setPatientResults(local);
    let alive = true;
    setSearchingPatients(true);
    const timer = setTimeout(() => {
      searchPatients(q)
        .then((items) => {
          searchCache.current.set(key, items || []);
          if (alive) setPatientResults(merge(items || []));
        })
        .catch(() => {})
        .finally(() => alive && setSearchingPatients(false));
    }, 200);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [patientSearch, patient, preloadedPatients]);

  // PDF step 2: doctors for the speciality (GET /doctors?specialization=), ONLY after patient + speciality are selected
  useEffect(() => {
    setDoctors([]);
    setDoctorId('');
    setDoctorsError('');
    if (!isOpen || screen !== 2 || !patient || !speciality) return;
    let alive = true;
    setLoadingDoctors(true);
    fetchDoctorsBySpecialization(speciality)
      .then((all) => {
        if (!alive) return;
        // The server has returned every doctor regardless of ?specialization=, so keep only this speciality's.
        // Uses the doctor's own specialization (raw), not the fallback the shared service fills in.
        const want = speciality.trim().toLowerCase();
        const list = all.filter((d) => {
          // Specialization was renamed Department in the DB; read either
          const own = d.raw?.departmentName ?? d.raw?.DepartmentName ?? d.raw?.Specialization ?? d.raw?.specialization ?? d.raw?.Department ?? d.raw?.department;
          return !own || String(own).trim().toLowerCase() === want;
        });
        setDoctors(list);
      })
      .finally(() => alive && setLoadingDoctors(false));
    return () => {
      alive = false;
    };
  }, [isOpen, screen, patient, speciality, listsVersion]);

  // PDF step 3 (optional): the doctor's working days (GET /doctor-availability/:doctorId), ONLY after a doctor is selected
  useEffect(() => {
    setWorkingDays([]);
    if (!isOpen || screen !== 2 || !patient || !doctorId) return;
    let alive = true;
    doctorAvailabilityService
      .getDoctorAvailability(doctorId)
      .then((rows) => alive && setWorkingDays(rows))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isOpen, screen, patient, doctorId]);

  // PDF step 4: slots for the date (GET /doctor-availability/:doctorId/slots?date=), ONLY after doctor AND date are selected
  useEffect(() => {
    setSlots([]);
    setSlot('');
    setSlotsMessage('');
    if (!isOpen || screen !== 2 || !patient || !doctorId || !date) {
      setLoadingSlots(false);
      return;
    }
    let alive = true;
    setLoadingSlots(true);
    doctorAvailabilityService
      .getDoctorSlots(doctorId, date)
      .then((all) => {
        if (!alive) return;
        const upcoming = date === localDate() ? all.filter((s) => s.time > localTime()) : all; // past times are left out
        setSlots(upcoming);
        if (!upcoming.some((s) => s.available)) {
          setSlotsMessage(
            upcoming.length ? 'All times on this date are booked. Please choose another date.' : 'No times are left on this date. Please choose another date.'
          );
        }
      })
      .catch((err) => {
        if (!alive) return;
        setSlotsMessage(
          err.response?.status === 404
            ? 'The doctor does not work on this date. Please choose another date.'
            : extractApiError(err, 'Could not load the available times. Please try again.').message
        );
      })
      .finally(() => alive && setLoadingSlots(false));
    return () => {
      alive = false;
    };
  }, [isOpen, screen, patient, doctorId, date, slotsVersion]);

  if (!isOpen) return null;

  const goToScreen2 = () => {
    if (!patient) {
      setPatientError('Please search for a registered patient and select one.');
      return;
    }
    setPatientError('');
    setScreen(2);
  };

  // PDF step 5: POST /admin/appointments
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!doctorId || !date || !slot) {
      setSubmitError(
        !doctorId ? 'Please select a doctor.' : !date ? 'Please select a consultation date.' : 'Please select a consultation time.'
      );
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    if (locked) {
      const newDateTime = `${date}T${slot}`;
      const id = rescheduleAppointment.id ?? rescheduleAppointment.appointmentId;
      let res;
      try {
        res = await onReschedule(id, newDateTime);
      } catch (err) {
        setSubmitError(extractApiError(err, 'Could not reschedule the appointment.').message);
        if (err.response?.status === 409) setSlotsVersion((v) => v + 1);
        setSubmitting(false);
        return;
      }
      const doctorName = formatDoctorDisplayName(selectedDoctor?.DoctorName || '');
      logAudit('Appointment', 'Appointment Rescheduled', `Rescheduled appointment #${id} for ${patient.name} with ${doctorName} to ${date} at ${slot}.`);
      showToast('Appointment Rescheduled', `${formatPersonName(patient.name)} with ${doctorName} moved to ${fmtDate(date)} at ${to12h(slot)}.`);
      onBooked?.();
      setConfirmed({ appointmentId: id, message: res?.message || res?.Message || 'Appointment rescheduled successfully.' });
      setSubmitting(false);
      return;
    }
    let result;
    try {
      result = await bookAppointment({
        doctorId,
        // Booking now requires the doctor's department (Specialization -> Department rename)
        departmentId:
          doctorRaw.DepartmentId ?? doctorRaw.departmentId ?? doctorRaw.DepartmentID ?? doctorRaw.Department?.DepartmentId ?? doctorRaw.department?.departmentId,
        patientId: patient.PatientId,
        appointmentDateTime: `${date}T${slot}`,
        appointmentType,
        reason,
      });
    } catch (err) {
      const parsed = extractApiError(err, 'Could not book the appointment.');
      const details = Object.values(parsed.fieldErrors || {}).filter(Boolean).join('; ');
      setSubmitError(details ? `${parsed.message} ${details}` : parsed.message);
      if (err.response?.status === 409) setSlotsVersion((v) => v + 1); // slot was taken: reload the free ones
      setSubmitting(false);
      return;
    }
    const appointmentId = result?.AppointmentId ?? result?.appointmentId;
    const doctorName = formatDoctorDisplayName(selectedDoctor?.DoctorName || '');
    logAudit(
      'Appointment',
      'Appointment Booked',
      `Booked ${patient.name} with ${doctorName} on ${date} at ${slot}${appointmentId ? ` (Appointment #${appointmentId})` : ''}.`
    );
    showToast('Appointment Booked', `${formatPersonName(patient.name)} with ${doctorName} on ${fmtDate(date)} at ${to12h(slot)}.`);
    onBooked?.();
    setConfirmed({ appointmentId, message: result?.Message || result?.message });
    setSubmitting(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ type: 'spring', damping: 28, stiffness: 350 }}
          className="relative w-full max-w-3xl my-auto z-10 max-h-[92vh] flex flex-col bg-white rounded-2xl sm:rounded-3xl border border-teal-500/25 shadow-2xl overflow-hidden"
        >
          {confirmed ? (
            /* Confirmation pass, as on the landing page */
            <div className="p-5 sm:p-7 max-h-[88vh] overflow-y-auto space-y-5 text-slate-900">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 sm:pb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 font-bold px-2 py-0.5 bg-emerald-50 rounded border border-emerald-200">
                      {locked ? 'APPOINTMENT RESCHEDULED' : 'APPOINTMENT CONFIRMED'}{confirmed.appointmentId ? ` • ID #${confirmed.appointmentId}` : ''}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase font-sans mt-0.5">Digital Consultation Pass</h3>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <div className="text-left sm:text-right bg-slate-50 p-2 sm:p-2.5 rounded-xl border border-slate-200/80">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Patient MRN</span>
                    <span className="text-xs sm:text-sm font-mono font-black text-teal-800">{patient.mrn}</span>
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">Attending Doctor</span>
                  <div className="flex items-center gap-3">
                    <img
                      src="/assets/doctor-profile.png"
                      alt=""
                      className="w-14 h-14 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 font-sans">{formatDoctorDisplayName(selectedDoctor?.DoctorName || '')}</h4>
                      <p className="text-xs text-teal-700 font-medium">{selectedDoctor?.Specialization || speciality}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-teal-600" />
                      <span>{fmtDate(date)}</span>
                    </span>
                    <span className="font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded border border-teal-200">{to12h(slot)}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">Patient & Visit</span>
                  <div className="space-y-1 text-xs">
                    <InfoRow label="Patient:">{formatPersonName(patient.name)}</InfoRow>
                    <InfoRow label="Contact:">{patient.phone || '—'}</InfoRow>
                    <InfoRow label="Age & Gender:">
                      {patient.age ? `${patient.age} yrs` : 'Adult'} • {patient.gender}
                    </InfoRow>
                    <InfoRow label="Visit Type:">{appointmentType}</InfoRow>
                    {selectedDoctor?.ConsultationFee != null && (
                      <InfoRow label="Consultation Fee:">
                        <span className="text-emerald-700 font-mono">₹{Number(selectedDoctor.ConsultationFee).toLocaleString('en-IN')}</span>
                      </InfoRow>
                    )}
                  </div>
                  {(doctorRaw.OpdCabin || doctorRaw.opdCabin) && (
                    <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-teal-800 font-mono">
                      <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>Outpatient Pavilion • {doctorRaw.OpdCabin || doctorRaw.opdCabin}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-700">
                  <span className="font-bold text-slate-900">{confirmed.message || 'Appointment booked successfully.'}</span> Please ask the patient to show
                  this MRN at the reception desk.
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2 bg-teal-700 text-white rounded-xl text-xs font-mono font-bold uppercase hover:bg-teal-800 transition-all cursor-pointer shadow-xs active:scale-98 shrink-0"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full max-h-[92vh] overflow-hidden bg-white text-slate-900">
              {/* Header */}
              <div className="px-5 pt-5 pb-3 sm:px-8 sm:pt-6 sm:pb-4 border-b border-slate-100 shrink-0 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono font-bold uppercase text-teal-800 tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                      <span>STEP 0{screen} OF 02</span>
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black text-slate-900 uppercase font-sans mt-0.5">
                      {screen === 1 ? 'Patient Details' : 'Doctor & Schedule'}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60">
                      <ShieldCheck className="w-4 h-4 text-teal-600" />
                      <span>{locked ? 'Rescheduling an appointment' : 'Booking for a patient'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={close}
                      className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                      aria-label="Close modal"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {['1. Patient Details', '2. Doctor & Schedule'].map((label, i) => (
                    <div key={label} className="space-y-1">
                      <div className={`h-1.5 sm:h-2 rounded-full transition-all duration-400 ${screen >= i + 1 ? 'bg-teal-600' : 'bg-slate-200'}`} />
                      <span className={`text-[10px] font-mono font-bold uppercase ${screen === i + 1 ? 'text-teal-800' : 'text-slate-400'}`}>
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submission Error Banner */}
              {submitError && (
                <div className="mx-5 sm:mx-8 mt-3 p-3 sm:p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold font-sans">Booking Notice</p>
                    <p className="font-mono text-[11px] text-rose-700 mt-0.5">{submitError}</p>
                  </div>
                  <button type="button" onClick={() => setSubmitError('')} className="text-rose-400 hover:text-rose-600 text-xs p-1">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Scrollable Form Body */}
              <div className="overflow-y-auto px-5 py-4 sm:px-8 sm:py-5 flex-1">
                <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                  <AnimatePresence mode="wait">
                    {screen === 1 && (
                      <motion.div
                        key="screen-1"
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3.5 sm:space-y-4"
                      >
                        {/* Registered patient */}
                        <div className="space-y-1 sm:space-y-1.5">
                          <label className={labelCls}>
                            <User className="w-3.5 h-3.5 text-teal-600" />
                            <span>Registered Patient *</span>
                          </label>
                          {patient ? (
                            <div className="p-2.5 sm:p-3 rounded-2xl border bg-teal-50/80 border-teal-600 ring-2 ring-teal-500/20 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 font-bold">
                                  {formatPersonName(patient.name).charAt(0)}
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-sm font-bold text-slate-900 truncate">{formatPersonName(patient.name)}</h4>
                                  <p className="text-[11px] font-mono text-slate-500">
                                    {patient.mrn} • {patient.phone || '—'} • {patient.age ? `${patient.age} yrs` : 'Adult'} • {patient.gender}
                                  </p>
                                </div>
                              </div>
                              {/* Booked from a patient's own row: the patient is fixed */}
                              {!initialPatient && !locked && (
                                <button
                                  type="button"
                                  onClick={() => setPatient(null)}
                                  className="text-xs font-mono font-bold text-teal-800 hover:underline cursor-pointer shrink-0 uppercase"
                                >
                                  Change
                                </button>
                              )}
                            </div>
                          ) : (
                            <>
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                  type="text"
                                  value={patientSearch}
                                  onChange={(e) => setPatientSearch(e.target.value)}
                                  placeholder="Search by patient name, MRN, or phone number"
                                  className={`${inputCls(patientError)} pl-10 sm:pl-10`}
                                />
                                {searchingPatients && (
                                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-600 animate-spin" />
                                )}
                              </div>
                              {patientError && <p className="text-[11px] font-mono text-rose-600">{patientError}</p>}
                              {patientSearch.trim() && (!searchingPatients || patientResults.length > 0) && (
                                <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1 pt-1">
                                  {patientResults.length === 0 ? (
                                    <p className="p-3 text-center rounded-2xl bg-amber-50 border border-amber-200 text-xs font-mono text-amber-800">
                                      No registered patient matches this search. Please register the patient first, then book the appointment.
                                    </p>
                                  ) : (
                                    patientResults.map((p) => (
                                      <button
                                        key={p.PatientId}
                                        type="button"
                                        disabled={p.isGuest}
                                        onClick={() => {
                                          setPatient(p);
                                          setPatientError('');
                                        }}
                                        className="w-full p-2.5 sm:p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 bg-white hover:bg-slate-50 border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        <div className="min-w-0">
                                          <h4 className="text-sm font-bold text-slate-900 truncate">{formatPersonName(p.name)}</h4>
                                          <p className="text-[11px] font-mono text-slate-500">
                                            {p.mrn} • {p.phone || '—'} • {p.gender}
                                          </p>
                                        </div>
                                        {/* Per the PDF: landing-page patients without a login can't be booked here (400) */}
                                        {p.isGuest ? (
                                          <span className="text-[10px] font-mono text-amber-700 shrink-0">No portal login · can't be booked here</span>
                                        ) : (
                                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                                        )}
                                      </button>
                                    ))
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        {/* Appointment type */}
                        <div className="space-y-1 sm:space-y-1.5">
                          <label className={labelCls}>
                            <ClipboardList className="w-3.5 h-3.5 text-teal-600" />
                            <span>Appointment Type</span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {APPOINTMENT_TYPES.map((t) => (
                              <button key={t} type="button" disabled={locked} onClick={() => setAppointmentType(t)} className={`${chipCls(appointmentType === t)} ${locked ? 'cursor-not-allowed opacity-70' : ''}`}>
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Reason for Consultation */}
                        <div className="space-y-1 sm:space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className={labelCls}>
                              <FileText className="w-3.5 h-3.5 text-teal-600" />
                              <span>Symptoms / Reason for Visit</span>
                            </label>
                            <span className="text-[10px] font-mono text-slate-400">Optional</span>
                          </div>
                          <textarea
                            rows={2}
                            maxLength={500}
                            value={reason}
                            readOnly={locked}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Briefly describe the symptoms or the reason for the visit (up to 500 characters)"
                            className={`${inputCls(false)} resize-none`}
                          />
                        </div>

                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={goToScreen2}
                            className="w-full py-3.5 sm:py-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/10 active:scale-98"
                          >
                            <span>Continue to Doctor & Schedule</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {screen === 2 && (
                      <motion.div
                        key="screen-2"
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 16 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-4"
                      >
                        {/* 1. Speciality */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className={labelCls}>
                              <Building2 className="w-3.5 h-3.5 text-teal-600" />
                              <span>1. Clinical Speciality *</span>
                            </label>
                            <span className="text-[10px] font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {specialities.length} {specialities.length === 1 ? 'Speciality' : 'Specialities'}
                            </span>
                          </div>
                          <div className="relative">
                            <select
                              value={speciality}
                              onChange={(e) => {
                                setSpeciality(e.target.value);
                                setDoctorId('');
                                setWorkingDays([]);
                                setDate('');
                                setSlots([]);
                                setSlot('');
                                setSlotsMessage('');
                              }}
                              className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-900 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer font-medium appearance-none pr-10"
                            >
                              <option value="">
                                {loadingSpecialities
                                  ? 'Loading specialities...'
                                  : specialitiesError
                                    ? 'Specialities could not be loaded'
                                    : specialities.length === 0
                                      ? 'No specialities found'
                                      : 'Select a clinical speciality...'}
                              </option>
                              {specialities.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                              <ChevronDown className="w-4 h-4" />
                            </div>
                          </div>
                          {specialitiesError && <ListError message={specialitiesError} onRetry={() => setListsVersion((v) => v + 1)} />}
                        </div>

                        {/* 2. Doctor */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className={labelCls}>
                              <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                              <span>2. Select Attending Doctor *</span>
                            </label>
                            <span className="text-[10px] font-mono text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                              {doctors.length} {doctors.length === 1 ? 'Doctor' : 'Doctors'}
                            </span>
                          </div>
                          {loadingDoctors ? (
                            <p className="p-4 text-center text-xs font-mono text-slate-500 flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin text-teal-600" /> Loading doctors...
                            </p>
                          ) : doctorsError ? (
                            <ListError message={doctorsError} onRetry={() => setListsVersion((v) => v + 1)} />
                          ) : !speciality ? (
                            <div className="p-4 text-center rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-500">
                              Choose a speciality to see its doctors.
                            </div>
                          ) : doctors.length === 0 ? (
                            <div className="p-4 text-center rounded-2xl bg-amber-50 border border-amber-200 text-xs font-mono text-amber-800">
                              No doctors are available for this speciality.
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Autocomplete
                                value={doctorId}
                                disabled={locked}
                                onChange={(v) => setDoctorId(v ? String(v) : '')}
                                options={doctors}
                                getOptionLabel={(d) => formatDoctorDisplayName(d.DoctorName)}
                                getOptionValue={(d) => String(d.DoctorId)}
                                getOptionSubtitle={(d) => {
                                  const raw = d.raw || {};
                                  const exp = raw.YearsOfExperience ?? raw.yearsOfExperience;
                                  const days = doctorDays(d);
                                  return [
                                    raw.QualificationDegree || raw.qualificationDegree || raw.Qualification || raw.qualification,
                                    exp != null && `${exp} Yrs Exp`,
                                    d.ConsultationFee != null && `₹${Number(d.ConsultationFee).toLocaleString('en-IN')}`,
                                    days && `Works ${days}`,
                                  ]
                                    .filter(Boolean)
                                    .join(' • ');
                                }}
                                renderOption={(d, { isSelected }) => <DoctorOption doc={d} isSelected={isSelected} />}
                                placeholder="Search or select a doctor"
                              />
                              {selectedDoctor &&
                                (() => {
                                  const raw = selectedDoctor.raw || {};
                                  const qualification = raw.QualificationDegree || raw.qualificationDegree || raw.Qualification || raw.qualification;
                                  const experience = raw.YearsOfExperience ?? raw.yearsOfExperience;
                                  // the bookable schedule when loaded, else the profile's OPD days
                                  const days = workingDaysText(workingDays) || doctorDays(selectedDoctor);
                                  return (
                                    <div className="p-2.5 sm:p-3 rounded-2xl border bg-teal-50/80 border-teal-600 ring-2 ring-teal-500/20 flex items-center gap-3">
                                      <div className="relative shrink-0">
                                        <img
                                          src="/assets/doctor-profile.png"
                                          alt=""
                                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover object-top border border-slate-200"
                                        />
                                        <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                          <h4 className="text-sm font-bold text-slate-900 font-sans truncate">
                                            {formatDoctorDisplayName(selectedDoctor.DoctorName)}
                                          </h4>
                                          <span className="text-[10px] font-mono text-slate-400">(ID: {selectedDoctor.DoctorId})</span>
                                        </div>
                                        <p className="text-[11px] text-teal-800 font-medium truncate font-sans">
                                          {[qualification, experience != null && `${experience} Yrs Exp`, selectedDoctor.Specialization].filter(Boolean).join(' • ')}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 text-[10px] font-mono">
                                          {selectedDoctor.ConsultationFee != null && (
                                            <span className="text-emerald-700 font-bold">₹{Number(selectedDoctor.ConsultationFee).toLocaleString('en-IN')} Fee</span>
                                          )}
                                          <span className="flex flex-wrap items-center gap-1 text-slate-600">
                                            <span className="font-bold">Working days:</span>
                                            {days
                                              ? WEEK.map((d) => (
                                                  <span
                                                    key={d}
                                                    className={`text-[9px] font-bold px-1.5 py-px rounded ${
                                                      days.includes(d) ? 'bg-teal-600 text-white' : 'bg-white text-slate-300 border border-slate-200'
                                                    }`}
                                                  >
                                                    {d}
                                                  </span>
                                                ))
                                              : 'Not set'}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}
                            </div>
                          )}
                        </div>

                        {/* 3. Date & slots */}
                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 space-y-3.5">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <label className={labelCls}>
                                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                                <span>3. Consultation Date *</span>
                              </label>
                              <span className="text-[11px] font-mono text-teal-800 font-bold bg-teal-100/60 px-2 py-0.5 rounded border border-teal-200">
                                {fmtDate(date)}
                              </span>
                            </div>

                            {/* Working days from GET /doctor-availability/:doctorId */}
                            {doctorId && workingDays.length > 0 && (
                              <div className="mb-2 text-[11px] font-mono text-teal-800 bg-teal-50/70 border border-teal-200/70 px-2.5 py-1.5 rounded-xl">
                                Working days:{' '}
                                <strong>
                                  {workingDays.map((w) => String(w.DayOfWeek ?? w.dayOfWeek).slice(0, 3)).join(', ')}
                                </strong>
                              </div>
                            )}

                            {doctorId && date && !worksThatDay && (
                              <div className="mb-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2 font-mono">
                                <BadgeAlert className="w-4 h-4 text-amber-600 shrink-0" />
                                <span>
                                  {formatDoctorDisplayName(selectedDoctor?.DoctorName || '')} works only on{' '}
                                  <strong className="underline">
                                    {workingDays.map((w) => String(w.DayOfWeek ?? w.dayOfWeek).slice(0, 3)).join(', ')}
                                  </strong>
                                  . Please choose one of these days.
                                </span>
                              </div>
                            )}

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <div className="flex items-center gap-1.5 flex-1">
                                {quickDates.map((item) => (
                                  <button
                                    type="button"
                                    key={item.label}
                                    onClick={() => setDate(item.date)}
                                    className={`flex-1 py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer text-center ${
                                      date === item.date ? 'bg-teal-700 text-white border-teal-700 shadow-2xs' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                ))}
                              </div>
                              <input
                                type="date"
                                min={today}
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full sm:w-44 py-2 px-3 bg-white border border-slate-200 rounded-xl text-slate-800 font-mono text-xs font-bold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
                              />
                            </div>
                          </div>

                          {/* Time Slots from GET /doctor-availability/:doctorId/slots */}
                          <div className="pt-3 border-t border-slate-200/60 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <label className={labelCls}>
                                <Clock className="w-3.5 h-3.5 text-teal-600" />
                                <span>
                                  Consultation Time
                                  {shift ? ` (Doctor's hours: ${shift.StartTime ?? shift.startTime}-${shift.EndTime ?? shift.endTime})` : ''} *
                                </span>
                              </label>
                              <div className="text-right">
                                {currentDate && (
                                  <span className="block text-[11px] font-mono text-amber-700 font-bold">
                                    Current: {fmtDate(currentDate)} at {to12h(currentTime)}
                                  </span>
                                )}
                                <span className="text-[11px] font-mono text-teal-800 font-bold">Selected: {slot ? to12h(slot) : 'None'}</span>
                              </div>
                            </div>

                            {!doctorId ? (
                              <p className="p-3 bg-white border border-dashed border-slate-300 rounded-xl text-xs text-slate-500 font-mono text-center">
                                Select a doctor above first, then choose a consultation date to view available slots.
                              </p>
                            ) : !date ? (
                              <p className="p-3 bg-white border border-dashed border-slate-300 rounded-xl text-xs text-slate-500 font-mono text-center">
                                Select a consultation date above to load available time slots.
                              </p>
                            ) : loadingSlots ? (
                              <p className="text-xs font-mono text-slate-500 flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-teal-600" /> Loading available times...
                              </p>
                            ) : (
                              <>
                                {slotsMessage && (
                                  <p className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-mono">{slotsMessage}</p>
                                )}
                                {[
                                  ['Morning Sessions', Sun, 'text-amber-500', morningSlots],
                                  ['Afternoon Sessions', Sunset, 'text-indigo-500', afternoonSlots],
                                ].map(
                                  ([title, Icon, iconCls, list]) =>
                                    list.length > 0 && (
                                      <div key={title} className="space-y-1.5">
                                        <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500 font-semibold uppercase tracking-wider">
                                          <Icon className={`w-3 h-3 ${iconCls}`} />
                                          <span>{title}</span>
                                        </span>
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                          {list.map(({ time, available }) =>
                                            date === currentDate && time === currentTime ? (
                                              // Reschedule: this appointment's present slot, shown for reference
                                              <button
                                                type="button"
                                                key={time}
                                                disabled
                                                title="Current appointment time"
                                                className="py-1.5 px-1 rounded-xl text-xs font-mono font-bold border text-center bg-amber-50 text-amber-800 border-amber-300 cursor-not-allowed"
                                              >
                                                <span>{to12h(time)}</span>
                                                <span className="block text-[9px] font-semibold uppercase tracking-wider">Current</span>
                                              </button>
                                            ) : available ? (
                                              <button type="button" key={time} onClick={() => setSlot(time)} className={chipCls(slot === time)}>
                                                {to12h(time)}
                                              </button>
                                            ) : (
                                              // Booked: shown greyed out so the gap is explained, but it can't be picked
                                              <button
                                                type="button"
                                                key={time}
                                                disabled
                                                title="Already booked"
                                                className="py-1.5 px-1 rounded-xl text-xs font-mono font-bold border text-center bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                                              >
                                                <span className="line-through">{to12h(time)}</span>
                                                <span className="block text-[9px] font-semibold uppercase tracking-wider no-underline">Booked</span>
                                              </button>
                                            )
                                          )}
                                        </div>
                                      </div>
                                    )
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* 4. Live Booking Summary Strip */}
                        <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-teal-50 via-teal-50/70 to-emerald-50/50 border border-teal-200/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-[10px] font-mono text-slate-500 block uppercase">Patient</span>
                              <span className="font-bold text-slate-900 truncate max-w-[150px] block">{formatPersonName(patient?.name || '')}</span>
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 block uppercase">Doctor</span>
                            <span className="font-bold text-teal-800 truncate max-w-[170px] block">
                              {selectedDoctor ? `${formatDoctorDisplayName(selectedDoctor.DoctorName)} (ID: ${selectedDoctor.DoctorId})` : '—'}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-mono text-slate-500 block uppercase">Fee & Time</span>
                            <span className="font-bold font-mono text-teal-900">
                              {selectedDoctor?.ConsultationFee != null ? `₹${Number(selectedDoctor.ConsultationFee).toLocaleString('en-IN')} • ` : ''}
                              {fmtDate(date)} at {slot ? to12h(slot) : '—'}
                            </span>
                          </div>
                        </div>

                        {/* 5. Action Buttons */}
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setScreen(1)}
                            disabled={submitting}
                            className="py-3 sm:py-3.5 px-4 sm:px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Back</span>
                          </button>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 py-3 sm:py-3.5 bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white rounded-xl text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/10 active:scale-98"
                          >
                            {submitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin text-white" />
                                <span>{locked ? 'Rescheduling the appointment...' : 'Booking the appointment...'}</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{locked ? 'Confirm Reschedule' : 'Confirm & Book Appointment'}</span>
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
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BookAppointmentModal;
