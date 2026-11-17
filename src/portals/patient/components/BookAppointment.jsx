import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { patientService, normalizeDoctor } from '../services/patientService';
import { Clock, CheckCircle2, ArrowRight, ArrowLeft, Video, MapPin, Star, ShieldCheck, FileText, Home, Search, X, Calendar, AlertCircle, RefreshCw } from 'lucide-react';

const ff = "'Plus Jakarta Sans', system-ui, sans-serif";
const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';

// Configurable flag to enable or disable the Video Call feature
export const VIDEO_CALL_ENABLED = false;

const formatSlotTo24h = (dateStr, slotStr) => {
  if (!slotStr) return `${dateStr}T10:00`;
  const clean = String(slotStr).trim();
  if (/^\d{1,2}:\d{2}$/.test(clean)) {
    const [h, m] = clean.split(':');
    return `${dateStr}T${h.padStart(2, '0')}:${m}`;
  }
  const match = clean.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return `${dateStr}T${clean}`;
  let h = parseInt(match[1], 10);
  const m = match[2];
  const period = match[3].toUpperCase();
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  const h24 = String(h).padStart(2, '0');
  return `${dateStr}T${h24}:${m}`;
};

export const formatSlotTo12h = (slotStr) => {
  if (!slotStr) return '';
  const clean = String(slotStr).trim();
  const match12 = clean.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (match12) return clean;
  const [hStr, mStr] = clean.split(':');
  const hNum = parseInt(hStr, 10);
  if (isNaN(hNum)) return clean;
  let period = 'AM';
  let h12 = hNum;
  if (hNum >= 12) {
    period = 'PM';
    if (hNum > 12) h12 = hNum - 12;
  } else if (hNum === 0) {
    h12 = 12;
  }
  return `${String(h12).padStart(2, '0')}:${mStr || '00'} ${period}`;
};

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const BookAppointment = () => {
  const {
    doctors = [],
    departments = [],
    addAppointment,
    selectedDoctorForBooking,
    setActiveTab,
    hasProfile
  } = usePatient();

  const [step, setStep] = useState(() => selectedDoctorForBooking ? 2 : 1);
  const [selectedDoctor, setSelectedDoctor] = useState(() => selectedDoctorForBooking || doctors?.[0] || null);
  const [selectedDate, setSelectedDate] = useState(getTomorrowDate());
  const [selectedSlot, setSelectedSlot] = useState(() => (selectedDoctorForBooking?.timeSlots?.[0]) || (doctors?.[0]?.timeSlots?.[0]) || '10:00 AM');
  const [liveSlots, setLiveSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [noSlotsMessage, setNoSlotsMessage] = useState('');
  const [appointmentMode, setAppointmentMode] = useState('In-Person');
  const [reason, setReason] = useState('');

  // Department & Doctor list state (API 1 & API 2 integration)
  const [departmentsList, setDepartmentsList] = useState(() => departments || []);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(null); // null means All departments
  const [doctorsList, setDoctorsList] = useState(() => doctors || []);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [meta, setMeta] = useState({ total: doctors?.length || 0, page: 1, pageSize: 10, totalPages: 1 });
  const [searchQuery, setSearchQuery] = useState('');
  const [doctorApiError, setDoctorApiError] = useState('');

  const [createdBooking, setCreatedBooking] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (selectedDoctorForBooking) {
      setSelectedDoctor(selectedDoctorForBooking);
      if (selectedDoctorForBooking.initialReason) {
        setReason(selectedDoctorForBooking.initialReason);
      }
      setStep(2);
    }
  }, [selectedDoctorForBooking]);

  // Fetch live 15-minute slots for selected doctor and date
  useEffect(() => {
    if (!selectedDoctor?.id || !selectedDate) return;

    let isMounted = true;
    const fetchSlots = async () => {
      setIsLoadingSlots(true);
      setNoSlotsMessage('');
      try {
        const slots = await patientService.getDoctorSlots(selectedDoctor.id, selectedDate);
        if (!isMounted) return;

        // Check if selectedDate is today
        const todayStr = new Date().toISOString().split('T')[0];
        const isToday = selectedDate === todayStr;
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();

        // Process and filter slots
        const processedSlots = (slots || []).map((s) => {
          const rawTime = s.SlotTime || s.slotTime || '';
          const display12h = formatSlotTo12h(rawTime);
          const isBooked = (s.SlotStatus || s.slotStatus) === 'Booked';

          // Check if past slot of today
          let isPast = false;
          if (isToday && rawTime) {
            const [h, m] = rawTime.split(':').map(Number);
            if (h < currentHour || (h === currentHour && m <= currentMinute)) {
              isPast = true;
            }
          }

          return {
            rawTime,
            display12h,
            isBooked,
            isPast,
            status: s.SlotStatus || s.slotStatus || 'Available'
          };
        }).filter(s => !s.isPast);

        setLiveSlots(processedSlots);

        if (processedSlots.length === 0) {
          const dateObj = new Date(selectedDate + 'T00:00:00');
          const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
          const daysAvailable = selectedDoctor.availableDays?.join(', ') || 'scheduled weekdays';
          setNoSlotsMessage(
            `Dr. ${selectedDoctor.name.replace(/^Dr\.\s*/i, '')} has no available clinic slots on ${dayName} (${selectedDate}). Available clinic days: ${daysAvailable}.`
          );
          setSelectedSlot('');
        } else {
          // Auto-select first available slot if currently selected slot isn't in available list
          const isCurrentValid = processedSlots.some(s => !s.isBooked && (s.rawTime === selectedSlot || s.display12h === selectedSlot));
          if (!isCurrentValid) {
            const firstAvailable = processedSlots.find(s => !s.isBooked);
            if (firstAvailable) {
              setSelectedSlot(firstAvailable.rawTime);
            } else {
              setSelectedSlot('');
            }
          }
        }
      } catch (err) {
        if (!isMounted) return;
        // Fallback to doctor's fallback timeSlots if API call encounters an issue
        const fallback = (selectedDoctor.timeSlots || []).map(t => ({
          rawTime: t,
          display12h: formatSlotTo12h(t),
          isBooked: false,
          isPast: false,
          status: 'Available'
        }));
        setLiveSlots(fallback);
        if (fallback.length > 0) {
          setSelectedSlot(fallback[0].rawTime);
        }
      } finally {
        if (isMounted) setIsLoadingSlots(false);
      }
    };

    fetchSlots();

    return () => {
      isMounted = false;
    };
  }, [selectedDoctor?.id, selectedDate]);

  // Screen flow 1: On load call API 1 for the department buttons / dropdown (show DepartmentName, keep DepartmentId)
  useEffect(() => {
    let isMounted = true;
    const loadDepartments = async () => {
      setIsLoadingDepartments(true);
      try {
        const res = await patientService.getDoctorDepartments();
        if (!isMounted) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) {
          setDepartmentsList(list);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Failed to load departments from API 1:', err);
      } finally {
        if (isMounted) setIsLoadingDepartments(false);
      }
    };

    loadDepartments();
    return () => { isMounted = false; };
  }, []);

  // Screen flow 2: Call API 2 for all doctors (page=1), or with departmentId when a department is picked
  // Screen flow 3: Page buttons use meta.totalPages
  const loadDoctors = useCallback(async (deptId, page) => {
    setIsLoadingDoctors(true);
    setDoctorApiError('');
    try {
      const res = await patientService.getDoctors({
        departmentId: deptId,
        page,
        pageSize: 10
      });
      const rawList = Array.isArray(res?.data) ? res.data : [];
      const normalized = rawList.map(normalizeDoctor);
      const resMeta = res?.meta || {
        total: normalized.length,
        page,
        pageSize: 10,
        totalPages: Math.max(1, Math.ceil(normalized.length / 10))
      };
      setDoctorsList(normalized);
      setMeta(resMeta);
    } catch (err) {
      console.error('Failed to load doctors from API 2:', err);
      setDoctorApiError(err.message || 'Unable to fetch doctors.');
      // Graceful fallback to context doctors if network fails
      if (doctors && doctors.length > 0) {
        const filtered = deptId !== null && deptId !== undefined
          ? doctors.filter(d => (d.DepartmentId === deptId || d.departmentId === deptId))
          : doctors;
        setDoctorsList(filtered);
        setMeta({ total: filtered.length, page: 1, pageSize: 10, totalPages: 1 });
      }
    } finally {
      setIsLoadingDoctors(false);
    }
  }, [doctors]);

  useEffect(() => {
    loadDoctors(selectedDepartmentId, currentPage);
  }, [selectedDepartmentId, currentPage, loadDoctors]);

  const handleSelectDepartment = (deptId) => {
    setSelectedDepartmentId(deptId);
    setCurrentPage(1); // Reset to page 1 on department switch per spec
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= (meta.totalPages || 1)) {
      setCurrentPage(newPage);
    }
  };

  const selectedDepartmentName = useMemo(() => {
    if (selectedDepartmentId === null || selectedDepartmentId === undefined) return 'All Departments';
    const found = departmentsList.find(d => d.DepartmentId === selectedDepartmentId);
    return found ? found.DepartmentName : `Department #${selectedDepartmentId}`;
  }, [selectedDepartmentId, departmentsList]);

  const filteredDoctors = doctorsList.filter((doc) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      (doc.name && doc.name.toLowerCase().includes(q)) ||
      (doc.DepartmentName && doc.DepartmentName.toLowerCase().includes(q)) ||
      (doc.departmentName && doc.departmentName.toLowerCase().includes(q)) ||
      (doc.specialty && doc.specialty.toLowerCase().includes(q)) ||
      (doc.specialization && doc.specialization.toLowerCase().includes(q)) ||
      (doc.title && doc.title.toLowerCase().includes(q)) ||
      (doc.qualification && doc.qualification.toLowerCase().includes(q)) ||
      (doc.doctorCode && doc.doctorCode.toLowerCase().includes(q))
    );
  });

  const handleNextToSlots = (doc) => {
    setSelectedDoctor(doc);
    setStep(2);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingError('');
    if (!reason.trim()) {
      setBookingError('Please describe your symptom or reason for visit.');
      return;
    }

    if (hasProfile === false) {
      setBookingError('A completed patient profile is required before booking an appointment.');
      return;
    }

    const appointmentDateTime = formatSlotTo24h(selectedDate, selectedSlot);
    const resolvedMode = (VIDEO_CALL_ENABLED && appointmentMode === 'Video Call') ? 'Video Call' : 'In-Person';
    const appointmentType = resolvedMode === 'Video Call' ? 'Video Consultation' : 'OPD';

    setIsSubmitting(true);
    try {
      const docId = Number(selectedDoctor.DoctorId || selectedDoctor.id);
      const deptId = selectedDoctor.DepartmentId !== undefined && selectedDoctor.DepartmentId !== null
        ? Number(selectedDoctor.DepartmentId)
        : (selectedDoctor.departmentId !== undefined && selectedDoctor.departmentId !== null ? Number(selectedDoctor.departmentId) : undefined);

      const newAppt = await addAppointment({
        doctorId: docId,
        departmentId: deptId,
        appointmentDateTime,
        appointmentType,
        reason: reason.trim(),
        doctorName: selectedDoctor.name,
        doctorSpecialty: selectedDoctor.DepartmentName || selectedDoctor.departmentName || selectedDoctor.specialty,
        doctorAvatar: selectedDoctor.avatar,
        mode: resolvedMode,
        location: resolvedMode === 'In-Person' ? selectedDoctor.location : 'Telehealth Virtual Suite',
        fee: selectedDoctor.fee
      });

      setCreatedBooking(newAppt);
      setStep(4);
    } catch (err) {
      setBookingError(err.message || 'Failed to book appointment. Please verify the time slot and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, label: 'Select Doctor' },
    { num: 2, label: 'Date & Slot' },
    { num: 3, label: 'Visit Reason' },
    { num: 4, label: 'Confirmed' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6" style={{ fontFamily: ff }}>

      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 text-teal-600" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Step Indicator */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex justify-between items-center relative">
          <div className="absolute top-4 left-0 right-0 h-[1px] bg-slate-200 z-0" />
          <div
            className="absolute top-4 left-0 h-[1px] transition-all duration-300 z-0"
            style={{ width: `${((step - 1) / 3) * 100}%`, background: PRIMARY }}
          />
          {steps.map((s) => (
            <div key={s.num} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs transition-all border-2"
                style={
                  step >= s.num
                    ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                    : { background: 'white', color: '#94a3b8', borderColor: '#e2e8f0' }
                }
              >
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </div>
              <span className="hidden sm:block text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Select Doctor */}
      {step === 1 && (
        <div className="bg-white p-4 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
                LUNAR HOSPITALS — STEP 1
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              SELECT DEPARTMENT &<br />SPECIALIST
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Filter by department or search by doctor name to choose an available physician.</p>
          </div>

          {/* Search Bar & Filter Controls */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                  placeholder="Search doctors by name or qualification (e.g. Radha, MBBS, Cardiology)..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="px-4 sm:px-5 py-2.5 rounded-xl text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 sm:gap-2 shrink-0 transition-colors cursor-pointer shadow-2xs active:scale-[0.98]"
                style={{ background: PRIMARY }}
                onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
                onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
                title="Search Doctors"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>
            </div>

            {/* Department Buttons (API 1: show DepartmentName, keep DepartmentId) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                  Department ({departmentsList.length > 0 ? departmentsList.length : 'All'})
                </label>
                {isLoadingDepartments && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-600 animate-pulse">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Loading departments...
                  </span>
                )}
              </div>

              {/* Department Buttons / Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
                <button
                  type="button"
                  onClick={() => handleSelectDepartment(null)}
                  className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10.5px] sm:text-[11px] font-mono font-bold whitespace-nowrap uppercase tracking-wide transition-all cursor-pointer border shrink-0"
                  style={
                    selectedDepartmentId === null
                      ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                      : { background: 'white', color: '#475569', borderColor: '#e2e8f0' }
                  }
                  onMouseEnter={e => { if (selectedDepartmentId !== null) { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.color = PRIMARY; } }}
                  onMouseLeave={e => { if (selectedDepartmentId !== null) { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#475569'; } }}
                >
                  All Departments
                </button>
                {departmentsList.map((dept) => {
                  const isSelected = selectedDepartmentId === dept.DepartmentId;
                  return (
                    <button
                      key={dept.DepartmentId}
                      type="button"
                      onClick={() => handleSelectDepartment(dept.DepartmentId)}
                      className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10.5px] sm:text-[11px] font-mono font-bold whitespace-nowrap uppercase tracking-wide transition-all cursor-pointer border shrink-0"
                      style={
                        isSelected
                          ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                          : { background: 'white', color: '#475569', borderColor: '#e2e8f0' }
                      }
                      onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.color = PRIMARY; } }}
                      onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#475569'; } }}
                    >
                      {dept.DepartmentName}
                    </button>
                  );
                })}
              </div>

              {/* Department Dropdown for mobile */}
              {departmentsList.length > 0 && (
                <div className="sm:hidden pt-1">
                  <select
                    value={selectedDepartmentId ?? ''}
                    onChange={(e) => handleSelectDepartment(e.target.value === '' ? null : Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    <option value="">All Departments</option>
                    {departmentsList.map((dept) => (
                      <option key={dept.DepartmentId} value={dept.DepartmentId}>
                        {dept.DepartmentName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Search / Filter summary */}
            {(searchQuery.trim() || selectedDepartmentId !== null) && (
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>
                  Showing {filteredDoctors.length} {filteredDoctors.length === 1 ? 'physician' : 'physicians'}
                  {searchQuery.trim() && (
                    <> matching &ldquo;<span className="font-semibold text-slate-800">{searchQuery}</span>&rdquo;</>
                  )}
                  {selectedDepartmentId !== null && (
                    <> in <span className="font-semibold text-teal-700">{selectedDepartmentName}</span></>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); handleSelectDepartment(null); }}
                  className="text-teal-700 hover:text-teal-900 font-bold hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

          {/* Doctor Cards */}
          {isLoadingDoctors ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="p-4 sm:p-5 rounded-xl border border-slate-200/70 bg-slate-50/50 animate-pulse h-40" />
              ))}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-800">No matching doctors found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {searchQuery
                    ? `No physicians found matching "${searchQuery}".`
                    : `No physicians available under ${selectedDepartmentName}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  handleSelectDepartment(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-mono font-bold text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-100 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Clear Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDoctors.map((doc) => (
                  <div
                    key={doc.id || doc.DoctorId}
                    className="p-4 sm:p-5 rounded-xl border border-slate-200/70 bg-slate-50/40 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="flex gap-3 sm:gap-4 items-start">
                      <img src={doc.avatar} alt={doc.name} className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-200 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">{doc.name}</h3>
                          {doc.doctorCode && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                              {doc.doctorCode}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold" style={{ color: PRIMARY }}>
                          {doc.DepartmentName || doc.departmentName || doc.specialty}
                        </p>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p className="text-[11px] text-slate-500 truncate min-w-0 flex-1" title={doc.qualification || doc.title}>
                            {doc.qualification || doc.title}
                          </p>
                          {(doc.YearsOfExperience || doc.experience) && (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 shadow-2xs border"
                              style={{
                                background: '#F0FDFA',
                                color: '#0F766E',
                                borderColor: '#99F6E4',
                              }}
                            >
                              <Clock className="w-3 h-3 text-teal-600 shrink-0" />
                              <span>
                                {doc.YearsOfExperience
                                  ? `${doc.YearsOfExperience} yrs exp`
                                  : (String(doc.experience).toLowerCase().includes('year') ? doc.experience : `${doc.experience} years`)}
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1.5 text-[10.5px] text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                          <span>{doc.rating || 4.9}</span>
                          <span className="text-slate-400 font-normal">({doc.reviews || 120})</span>
                          {doc.dutyStatus && (
                            <span className="ml-auto text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {doc.dutyStatus}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-slate-200/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-0">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-mono font-bold uppercase tracking-wide">Consultation Fee</span>
                        <span className="text-sm font-black text-slate-900">{doc.fee}</span>
                      </div>
                      <button
                        onClick={() => handleNextToSlots(doc)}
                        className="text-white font-mono font-bold px-4 py-2 rounded-full text-[10.5px] uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer group active:scale-[0.98]"
                        style={{ background: PRIMARY }}
                        onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
                        onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
                      >
                        SELECT DOCTOR <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Page buttons using meta.totalPages (Screen Flow Step 3) */}
              {meta?.totalPages > 1 && (
                <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs font-mono text-slate-500">
                    Page <span className="font-bold text-slate-800">{currentPage}</span> of <span className="font-bold text-slate-800">{meta.totalPages}</span>
                    {meta.total > 0 && <span className="ml-1 text-slate-400">({meta.total} total doctors)</span>}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1 || isLoadingDoctors}
                      onClick={() => handlePageChange(currentPage - 1)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-mono font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      Previous
                    </button>

                    {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        disabled={isLoadingDoctors}
                        onClick={() => handlePageChange(pageNum)}
                        className="w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer border"
                        style={
                          currentPage === pageNum
                            ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                            : { background: 'white', color: '#475569', borderColor: '#e2e8f0' }
                        }
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={currentPage >= meta.totalPages || isLoadingDoctors}
                      onClick={() => handlePageChange(currentPage + 1)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-mono font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Date & Slot */}
      {step === 2 && selectedDoctor && (
        <div className="bg-white p-4 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setStep(1)}
              className="text-[10.5px] font-mono font-bold uppercase tracking-wide flex items-center gap-1 cursor-pointer"
              style={{ color: PRIMARY }}
            >
              <ArrowLeft className="w-4 h-4" /> CHANGE DOCTOR
            </button>
            <span
              className="text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wide truncate max-w-[180px] sm:max-w-none"
              style={{ color: PRIMARY, background: `${PRIMARY}12` }}
            >
              {selectedDoctor.name}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
                LUNAR HOSPITALS — STEP 2
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              SELECT DATE & TIME
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live consultation slots synced with {selectedDoctor.name}&apos;s hospital schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em]">
                Consultation Date
              </label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-bold focus:outline-none focus:ring-2 transition-all cursor-pointer"
                style={{ '--tw-ring-color': PRIMARY }}
              />

              {/* Doctor working schedule badge */}
              <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200/60 text-[11px] text-teal-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-teal-800">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Scheduled Clinic Days</span>
                </div>
                <div className="text-slate-600 font-medium">
                  {selectedDoctor.availableDays?.join(', ') || 'Monday - Friday'}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em]">
                  Available 15-Min Slots
                </label>
                {isLoadingSlots && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-600 animate-pulse">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Fetching slots...
                  </span>
                )}
                {!isLoadingSlots && liveSlots.length > 0 && (
                  <span className="text-[10px] font-mono font-bold text-teal-700">
                    {liveSlots.filter(s => !s.isBooked).length} Available
                  </span>
                )}
              </div>

              {isLoadingSlots ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-10 rounded-xl bg-slate-100 animate-pulse border border-slate-200/50" />
                  ))}
                </div>
              ) : noSlotsMessage ? (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/80 text-amber-900 space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-bold text-amber-950">No Available Slots on this Date</p>
                      <p className="text-amber-800 mt-0.5">{noSlotsMessage}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-amber-200/70 flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-amber-900">Try next day:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const d = new Date(selectedDate);
                        d.setDate(d.getDate() + 1);
                        setSelectedDate(d.toISOString().split('T')[0]);
                      }}
                      className="px-3 py-1 rounded-lg bg-amber-200/90 hover:bg-amber-300 text-amber-950 font-mono font-bold text-[10px] uppercase tracking-wide transition-colors cursor-pointer"
                    >
                      Next Day →
                    </button>
                  </div>
                </div>
              ) : liveSlots.length === 0 ? (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-center text-xs text-slate-500">
                  No slots currently available for this day. Please pick another date.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                  {liveSlots.map((slot) => {
                    const isSelected = selectedSlot === slot.rawTime || selectedSlot === slot.display12h;
                    if (slot.isBooked) {
                      return (
                        <div
                          key={slot.rawTime}
                          className="py-2 px-2.5 rounded-xl text-[10.5px] font-mono border border-slate-200 bg-slate-100 text-slate-400 select-none cursor-not-allowed flex items-center justify-between opacity-60"
                          title="This slot is already booked"
                        >
                          <span className="truncate line-through">{slot.display12h}</span>
                          <span className="text-[8.5px] font-bold uppercase text-rose-500 ml-1">Booked</span>
                        </div>
                      );
                    }
                    return (
                      <button
                        key={slot.rawTime}
                        type="button"
                        onClick={() => setSelectedSlot(slot.rawTime)}
                        className="py-2 px-2.5 rounded-xl text-[10.5px] font-mono font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98]"
                        style={
                          isSelected
                            ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                            : { background: 'white', color: '#334155', borderColor: '#e2e8f0' }
                        }
                      >
                        <Clock className="w-3 h-3 shrink-0" />
                        <span className="truncate">{slot.display12h}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 font-mono font-bold text-[10.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-all cursor-pointer bg-white active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" /> BACK
            </button>
            <button
              type="button"
              onClick={() => { if (selectedSlot) setStep(3); }}
              disabled={!selectedSlot || isLoadingSlots}
              className="w-full sm:w-auto text-white font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer group active:scale-[0.98]"
              style={{ background: PRIMARY }}
              onMouseEnter={e => { if (selectedSlot && !isLoadingSlots) e.currentTarget.style.background = PRIMARY_DARK; }}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              CONTINUE TO DETAILS <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Profile Prerequisite Warning Banner */}
      {hasProfile === false && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <strong className="block text-sm font-bold text-amber-950 mb-0.5">Profile Required to Book Consultations</strong>
            Your patient chart & medical history must be created before you can schedule doctor appointments.
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="w-full sm:w-auto text-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs uppercase tracking-wide shrink-0 transition-colors cursor-pointer"
          >
            Complete Profile Now →
          </button>
        </div>
      )}

      {/* Booking Error Banner */}
      {bookingError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <span>{bookingError}</span>
        </div>
      )}

      {/* Step 3: Visit Reason */}
      {step === 3 && selectedDoctor && (
        <form onSubmit={handleConfirmBooking} className="bg-white p-4 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-[10.5px] font-mono font-bold uppercase tracking-wide flex items-center gap-1 cursor-pointer shrink-0"
              style={{ color: PRIMARY }}
            >
              <ArrowLeft className="w-4 h-4" /> BACK TO SLOTS
            </button>
            <span className="text-[10px] font-mono font-bold text-slate-400 truncate">
              {selectedDate} at {formatSlotTo12h(selectedSlot)}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
                LUNAR HOSPITALS — STEP 3
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              CONSULTATION MODE<br />& SYMPTOMS
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Provide details regarding your symptoms or reason for visiting.</p>
          </div>

          <div>
            <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-3">
              Select Consultation Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {[
                { mode: 'In-Person', icon: MapPin, subtitle: selectedDoctor.location, isAvailable: true },
                { mode: 'Video Call', icon: Video, subtitle: 'Virtual Room Telehealth', isAvailable: VIDEO_CALL_ENABLED },
              ].map(({ mode, icon: Icon, subtitle, isAvailable }) => {
                const isSelected = isAvailable && appointmentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    disabled={!isAvailable}
                    aria-disabled={!isAvailable}
                    onClick={() => {
                      if (isAvailable) setAppointmentMode(mode);
                    }}
                    className={`p-3.5 sm:p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${!isAvailable
                      ? 'bg-slate-100/80 border-slate-200 cursor-not-allowed select-none opacity-85'
                      : isSelected
                        ? 'cursor-pointer'
                        : 'bg-white hover:border-slate-300 cursor-pointer'
                      }`}
                    style={
                      !isAvailable
                        ? { borderColor: '#E2E8F0', background: '#F8FAFC' }
                        : isSelected
                          ? { borderColor: PRIMARY, background: `${PRIMARY}08`, color: PRIMARY }
                          : { borderColor: '#E2E8F0', color: '#64748B' }
                    }
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${!isAvailable ? 'text-slate-400' : ''}`}
                      style={isAvailable ? { color: PRIMARY } : { color: '#94A3B8' }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`block text-[11px] font-mono font-extrabold uppercase tracking-wide ${!isAvailable ? 'text-slate-400' : ''
                            }`}
                        >
                          {mode}
                        </span>
                        {!isAvailable && (
                          <span className="px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase tracking-wider bg-slate-200 text-slate-500 border border-slate-300/70 shrink-0">
                            Coming Soon
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] truncate block mt-0.5 ${!isAvailable ? 'text-slate-400' : 'text-slate-500'
                          }`}
                      >
                        {subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-2">
              Reason for Visit / Symptoms *
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Experiencing chest heaviness during light workouts, request ECG review."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 transition-all resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-full border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 font-mono font-bold text-[10.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-all cursor-pointer bg-white active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" /> BACK
            </button>
            <button
              type="submit"
              disabled={isSubmitting || hasProfile === false}
              className="w-full sm:w-auto text-white font-mono font-bold py-3.5 px-8 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 shadow-md cursor-pointer group active:scale-[0.98] disabled:opacity-50"
              style={{ background: PRIMARY }}
              onMouseEnter={e => { if (!isSubmitting) e.currentTarget.style.background = PRIMARY_DARK; }}
              onMouseLeave={e => { if (!isSubmitting) e.currentTarget.style.background = PRIMARY; }}
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  CONFIRMING WITH CLINIC...
                </>
              ) : (
                <>
                  CONFIRM & BOOK APPOINTMENT <ShieldCheck className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && createdBooking && (
        <div className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xl text-center space-y-6">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ background: `${PRIMARY}15` }}
          >
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" style={{ color: PRIMARY }} />
          </div>

          <div>
            <span
              className="text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ color: PRIMARY, background: `${PRIMARY}12` }}
            >
              BOOKING CONFIRMED
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold mt-3 uppercase tracking-tight" style={{ color: '#0F172A' }}>
              APPOINTMENT SLIP<br />
              <span style={{ color: PRIMARY }}>#{createdBooking.id}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Your appointment has been registered in the Lunar Hospitals EHR system.
            </p>
          </div>

          <div className="max-w-md mx-auto bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200/70 text-left space-y-3 text-xs">
            {[
              { label: 'Doctor', value: createdBooking.doctorName },
              { label: 'Specialty', value: createdBooking.doctorSpecialty, accent: true },
              { label: 'Date & Time', value: `${createdBooking.date} at ${createdBooking.time}` },
              { label: 'Location / Mode', value: createdBooking.location },
              { label: 'Consultation Fee', value: createdBooking.fee },
            ].map(({ label, value, accent }) => (
              <div key={label} className="flex justify-between border-b border-slate-200/60 pb-2 last:border-0 last:pb-0 gap-2">
                <span className="text-slate-500 font-mono shrink-0">{label}</span>
                <span className="font-bold text-right truncate" style={{ color: accent ? PRIMARY : '#0F172A' }}>{value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 pt-2">
            <button
              onClick={() => setActiveTab('appointments')}
              className="w-full sm:w-auto text-white font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer text-center"
              style={{ background: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              VIEW MY APPOINTMENTS
            </button>
            <button
              onClick={() => alert(`Appointment Slip #${createdBooking.id} downloaded.`)}
              className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
            >
              <FileText className="w-4 h-4" style={{ color: PRIMARY }} /> DOWNLOAD SLIP PDF
            </button>
          </div>

          {/* Footer stamp */}
          <div className="text-[8.5px] font-mono tracking-[0.18em] text-slate-400 uppercase text-center">
            PEOPLE | SCIENCE | A HEALTHIER TOMORROW
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
