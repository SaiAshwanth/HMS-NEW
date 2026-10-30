import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { EVENT_TYPES, INITIAL_SCHEDULE_EVENTS } from '../data/mockScheduleData';
import { EventDetailsDrawer } from '../components/schedule/EventDetailsDrawer';
import { NewEventModal } from '../components/schedule/NewEventModal';
import { RescheduleModal } from '../components/schedule/RescheduleModal';
import { DayEventsModal } from '../components/schedule/DayEventsModal';
import { RemindersPopover } from '../components/schedule/RemindersPopover';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  Search,
  Calendar as CalendarIcon,
  Clock,
  User,
  Filter,
  ArrowRight,
  MoreHorizontal,
  Coffee,
  Utensils,
  MessageSquare,
  Download,
  Check,
  X,
  AlertOctagon,
  Stethoscope,
} from 'lucide-react';

export const SchedulePage = ({
  embedded = false,
  isFullWidth = false,
  onToggleFullWidth,
}) => {
  const {
    addToast,
    startConsultationForPatient,
    activeDoctor,
    setActiveTab,
    activeEmergencyCase,
    attendEmergencyCase,
  } = useDoctorStore();

  // View mode: 'day' (default from model design), 'week', 'month'
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('doctor_schedule_view') || 'day';
  });

  useEffect(() => {
    localStorage.setItem('doctor_schedule_view', viewMode);
  }, [viewMode]);

  // Format date helper: YYYY-MM-DD
  const formatIsoDate = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Current selected anchor date (Default: Dynamic today's date)
  const [currentDate, setCurrentDate] = useState(() => new Date());

  // Mini calendar month browsing state
  const [miniCalMonth, setMiniCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Events collection - initialized from localStorage (merged with INITIAL_SCHEDULE_EVENTS)
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('doctor_schedule_events_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const savedIds = new Set(parsed.map((e) => String(e.id)));
          return [...parsed, ...INITIAL_SCHEDULE_EVENTS.filter((e) => !savedIds.has(String(e.id)))];
        }
      }
    } catch {}
    return INITIAL_SCHEDULE_EVENTS;
  });

  // Keep localStorage updated when events state changes
  useEffect(() => {
    try {
      localStorage.setItem('doctor_schedule_events_v2', JSON.stringify(events));
    } catch {}
  }, [events]);

  // Real-time synchronization when an appointment is booked from landing page
  useEffect(() => {
    const handleAppointmentBooked = () => {
      try {
        const saved = localStorage.getItem('doctor_schedule_events_v2');
        if (saved) {
          const parsed = JSON.parse(saved);
          const savedIds = new Set(parsed.map((e) => String(e.id)));
          setEvents([...parsed, ...INITIAL_SCHEDULE_EVENTS.filter((e) => !savedIds.has(String(e.id)))]);
        }
        const targetDate = localStorage.getItem('doctor_schedule_target_date');
        if (targetDate) {
          const [y, m, d] = targetDate.split('-').map(Number);
          if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
            setCurrentDate(new Date(y, m - 1, d));
            setMiniCalMonth(new Date(y, m - 1, 1));
          }
        }
      } catch {}
    };

    window.addEventListener('storage', handleAppointmentBooked);
    window.addEventListener('hms_appointment_booked', handleAppointmentBooked);
    return () => {
      window.removeEventListener('storage', handleAppointmentBooked);
      window.removeEventListener('hms_appointment_booked', handleAppointmentBooked);
    };
  }, []);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState({
    consultation: true,
    opd: true,
    surgery: true,
    followup: true,
    ward_round: true,
    meeting: true,
    personal: true,
  });

  // Collapsible Filters section
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  // Action menu for card options (...)
  const [openCardMenuId, setOpenCardMenuId] = useState(null);

  // Interactive Modals and Drawers
  const [activeEventDrawer, setActiveEventDrawer] = useState(null);
  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState(false);
  const [newEventDefaults, setNewEventDefaults] = useState(() => ({
    date: formatIsoDate(new Date()),
    startTime: '09:00',
    endTime: '09:30',
  }));
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [dayEventsTarget, setDayEventsTarget] = useState({
    isOpen: false,
    date: '',
    events: [],
  });

  // Reminders Popover & Bell state
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);

  const currentDateIso = useMemo(() => formatIsoDate(currentDate), [currentDate]);

  // Handle type filter toggle
  const toggleEventType = (typeId) => {
    setSelectedTypes((prev) => ({
      ...prev,
      [typeId]: !prev[typeId],
    }));
  };

  // Filter events for the active doctor (or general hospital events without doctorId)
  const doctorEvents = useMemo(() => {
    if (!activeDoctor?.id) return events;
    return events.filter((ev) => {
      if (!ev.doctorId) return true;
      return (
        String(ev.doctorId) === String(activeDoctor.id) ||
        String(ev.doctorId) === String(activeDoctor.DoctorId)
      );
    });
  }, [events, activeDoctor]);

  // Reminders Popover list for active doctor
  const remindersList = useMemo(() => {
    return doctorEvents
      .filter(
        (ev) =>
          ev.reminder ||
          ev.type === 'consultation' ||
          ev.status === 'Scheduled' ||
          ev.status === 'Confirmed'
      )
      .sort((a, b) => {
        if (a.date !== b.date) return (a.date || '').localeCompare(b.date || '');
        return (a.startTime || '').localeCompare(b.startTime || '');
      });
  }, [doctorEvents]);

  const unreadRemindersCount = useMemo(() => {
    return remindersList.filter((r) => !r.isRead).length;
  }, [remindersList]);

  // Filtered Events based on type and search query
  const filteredEvents = useMemo(() => {
    return doctorEvents.filter((ev) => {
      if (!selectedTypes[ev.type]) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = ev.title.toLowerCase().includes(query);
        const matchesPatient = ev.patientName?.toLowerCase().includes(query);
        const matchesPatientId = ev.patientId?.toLowerCase().includes(query);
        const matchesLocation = ev.location?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesPatient && !matchesPatientId && !matchesLocation) {
          return false;
        }
      }
      return true;
    });
  }, [doctorEvents, selectedTypes, searchQuery]);

  // Events for the selected date
  const selectedDateEvents = useMemo(() => {
    return filteredEvents
      .filter((ev) => ev.date === currentDateIso && ev.status !== 'Cancelled')
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }, [filteredEvents, currentDateIso]);

  // Total patient appointments count for the selected day
  const patientsTodayCount = useMemo(() => {
    return selectedDateEvents.filter((e) => e.patientName).length;
  }, [selectedDateEvents]);

  // Date Navigation handlers
  const handlePrevDay = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewMode === 'day') d.setDate(d.getDate() - 1);
      else if (viewMode === 'week') d.setDate(d.getDate() - 7);
      else if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
      return d;
    });
  };

  const handleNextDay = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewMode === 'day') d.setDate(d.getDate() + 1);
      else if (viewMode === 'week') d.setDate(d.getDate() + 7);
      else if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
      return d;
    });
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setMiniCalMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  // Label for the date selector pill
  const datePillLabel = useMemo(() => {
    const todayIso = formatIsoDate(new Date());
    const isToday = currentDateIso === todayIso;
    const monthShort = currentDate.toLocaleDateString('en-US', { month: 'short' });
    const day = currentDate.getDate();
    const year = currentDate.getFullYear();
    return isToday
      ? `Today, ${monthShort} ${day}, ${year}`
      : `${currentDate.toLocaleDateString('en-US', { weekday: 'short' })}, ${monthShort} ${day}, ${year}`;
  }, [currentDate, currentDateIso]);

  // Format 24-hr time to 12-hr AM/PM format (e.g. 09:00 -> 09:00 AM)
  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(hour12).padStart(2, '0')}:${String(m || 0).padStart(2, '0')} ${period}`;
  };

  // Calculate duration between startTime and endTime
  const getEventDuration = (ev) => {
    if (ev.duration) return ev.duration;
    if (ev.allDay) return 'All Day';
    if (!ev.startTime || !ev.endTime) return '30 min';
    const [sh, sm] = ev.startTime.split(':').map(Number);
    const [eh, em] = ev.endTime.split(':').map(Number);
    const mins = eh * 60 + em - (sh * 60 + sm);
    if (mins <= 0) return '30 min';
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  };

  // Mini Calendar Generation Matrix
  const miniCalMatrix = useMemo(() => {
    const year = miniCalMonth.getFullYear();
    const month = miniCalMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDayIndex = firstDay.getDay(); // 0 is Sun
    const totalDays = lastDay.getDate();

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const cells = [];

    // Prev month filler
    for (let i = startDayIndex - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 1, d);
      const iso = formatIsoDate(prevDate);
      cells.push({
        dayNum: d,
        iso,
        dateObj: prevDate,
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      const iso = formatIsoDate(dateObj);
      cells.push({
        dayNum: d,
        iso,
        dateObj,
        isCurrentMonth: true,
      });
    }

    // Next month filler (pad to 35)
    let nextDay = 1;
    while (cells.length < 35) {
      const nextDate = new Date(year, month + 1, nextDay);
      const iso = formatIsoDate(nextDate);
      cells.push({
        dayNum: nextDay,
        iso,
        dateObj: nextDate,
        isCurrentMonth: false,
      });
      nextDay++;
    }

    return cells;
  }, [miniCalMonth]);

  // Mini Calendar Navigation
  const handleMiniCalPrevMonth = () => {
    setMiniCalMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleMiniCalNextMonth = () => {
    setMiniCalMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Event Mutations
  const handleAddEvent = (newEvent) => {
    setEvents((prev) => [newEvent, ...prev]);
    addToast(`New booking added: ${newEvent.title}`, 'success');
  };

  const handleUpdateEvent = (id, fields) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...fields } : e))
    );
    if (fields.status) {
      addToast(`Status updated to ${fields.status}`, 'info');
    } else {
      addToast('Event updated successfully', 'success');
    }
  };

  const handleConfirmReschedule = (id, newSchedule) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...newSchedule } : e))
    );
    addToast(
      `Booking rescheduled to ${newSchedule.date} (${newSchedule.startTime}–${newSchedule.endTime})`,
      'success'
    );
  };

  const handleCancelEvent = (event) => {
    if (window.confirm(`Are you sure you want to cancel "${event.title}"?`)) {
      handleUpdateEvent(event.id, { status: 'Cancelled' });
      addToast(`Booking for "${event.title}" cancelled`, 'info');
    }
  };

  // Helper for patient avatar or initials
  const renderPatientAvatar = (name, avatarUrl) => {
    if (avatarUrl) {
      return (
        <img
          src={avatarUrl}
          alt={name || 'Patient'}
          className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200/80 shadow-2xs"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      );
    }
    const initials = (name || 'Patient')
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    return (
      <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200/90 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
        {initials}
      </div>
    );
  };

  // Status badge styling matching reference picture
  const renderStatusBadge = (status) => {
    const s = (status || 'Pending').toLowerCase();
    if (s === 'completed') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8F0] text-[#10B981] border border-[#A7F3D0]/60 inline-flex items-center gap-1">
          Completed
        </span>
      );
    }
    if (s === 'in progress' || s === 'in-progress' || s === 'in-room') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF5FF] text-[#3B82F6] border border-[#BFDBFE]/60 inline-flex items-center gap-1">
          In Progress
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF9C3] text-[#CA8A04] border border-[#FDE68A]/60 inline-flex items-center gap-1">
        Pending
      </span>
    );
  };

  // Timeline items interleaved with tea break, lunch break, and add appointment slot
  const timelineItems = useMemo(() => {
    const items = selectedDateEvents.map((ev) => ({
      type: 'event',
      time: ev.startTime || '09:00',
      timeLabel: formatTime12h(ev.startTime || '09:00'),
      data: ev,
    }));

    const todayIso = formatIsoDate(new Date());
    const isTargetDate =
      currentDateIso === todayIso || selectedDateEvents.length > 0;

    if (isTargetDate) {
      items.push({
        type: 'break',
        breakType: 'tea',
        time: '10:15',
        timeLabel: '10:15 AM',
        title: 'Tea Break (15 min)',
      });

      items.push({
        type: 'add_slot',
        time: '11:00',
        timeLabel: '11:00 AM',
        title: 'Add Appointment (30 min)',
      });

      items.push({
        type: 'break',
        breakType: 'lunch',
        time: '12:15',
        timeLabel: '12:15 PM',
        title: 'Lunch Break (45 min)',
      });
    }

    return items.sort((a, b) => a.time.localeCompare(b.time));
  }, [selectedDateEvents, currentDateIso]);

  return (
    <div className="w-full space-y-4 pb-12 select-none">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & BREADCRUMB: Doctor Schedule                               */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            Doctor Schedule
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage daily appointments and availability.
          </p>
        </div>

        {/* Top Right Action Buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => {
              addToast(
                `Schedule for ${datePillLabel} exported successfully as PDF.`,
                'success'
              );
            }}
            className="px-4 py-2 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200/90 shadow-2xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Schedule</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setNewEventDefaults({
                date: currentDateIso,
                startTime: '09:00',
                endTime: '09:30',
              });
              setIsNewEventModalOpen(true);
            }}
            className="px-4 py-2 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Block/Leave</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TWO-COLUMN MAIN LAYOUT                                                 */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ======================================================================= */}
        {/* LEFT COLUMN: Doctor Card + Mini Calendar + Filter Accordion (Matter)    */}
        {/* ======================================================================= */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-4">
          {/* Card 1: Doctor Profile Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col items-center text-center">
            {/* Doctor Photo */}
            <div className="relative">
              <img
                src={activeDoctor?.avatar || '/assets/doctor-profile.png'}
                alt={activeDoctor?.name || 'Doctor'}
                onError={(e) => {
                  e.currentTarget.src = '/assets/doctor-profile.png';
                }}
                className="w-20 h-20 rounded-full object-cover border-2 border-emerald-100 ring-4 ring-emerald-50/70 shadow-sm"
              />
            </div>

            {/* Doctor Name & Designation */}
            <h2 className="text-base font-black text-slate-900 mt-3 tracking-tight">
              {activeDoctor?.name || 'Dr. Medical Specialist'}
            </h2>
            <p className="text-xs font-semibold text-emerald-600 mt-0.5">
              {activeDoctor?.specialization || 'Consultant Specialist'}
            </p>

            {/* On Duty Status Badge */}
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/60">
              <span className={`w-1.5 h-1.5 rounded-full ${activeDoctor?.dutyStatus === 'On Duty' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{activeDoctor?.dutyStatus || 'On Duty'}</span>
            </div>

            {/* OPD Cabin & Shift Time Strip */}
            <div className="mt-2 text-[11px] text-slate-500 font-medium">
              <span>{activeDoctor?.opdCabin || 'OPD Suite 201'}</span>
              <span className="mx-1.5">•</span>
              <span className="font-mono text-slate-700 font-semibold">{activeDoctor?.opdStartTime || '09:00'} - {activeDoctor?.opdEndTime || '14:00'}</span>
            </div>

            {/* Stats Row */}
            <div className="w-full mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 text-center divide-x divide-slate-100">
              <div>
                <div className="text-base font-black text-slate-900">
                  {patientsTodayCount}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                  Patients Today
                </div>
              </div>
              <div>
                <div className="text-base font-black text-slate-900">4h</div>
                <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                  Available
                </div>
              </div>
            </div>

            {/* Send Message Button with Suitable Medical Emerald Color & Simple Decent Effect */}
            <button
              type="button"
              onClick={() => {
                addToast(
                  'Message sent to OPD nursing coordinator & cardiology desk.',
                  'success'
                );
              }}
              className="mt-4 w-full h-11 px-5 rounded-full border border-emerald-200/90 bg-[#F0FDF4]/70 hover:bg-[#DCFCE7]/80 hover:border-emerald-300 text-emerald-800 hover:text-emerald-950 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.98] group"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600 group-hover:scale-105 transition-transform" />
              <span>Send Message</span>
            </button>
          </div>

          {/* Card 2: Mini Month Calendar Widget */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3.5">
            {/* Month Header with < > Navigation */}
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">
                {miniCalMonth.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleMiniCalPrevMonth}
                  aria-label="Previous Month"
                  className="w-6 h-6 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleMiniCalNextMonth}
                  aria-label="Next Month"
                  className="w-6 h-6 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 text-center">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                <span
                  key={day}
                  className="text-[11px] font-bold text-slate-400 py-1"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {miniCalMatrix.map((cell, idx) => {
                const isSelected = cell.iso === currentDateIso;
                const isToday = cell.iso === formatIsoDate(new Date());
                const hasEvents = events.some(
                  (e) => e.date === cell.iso && e.status !== 'Cancelled'
                );

                return (
                  <button
                    key={`${cell.iso}-${idx}`}
                    type="button"
                    onClick={() => {
                      setCurrentDate(cell.dateObj);
                    }}
                    className={`h-7 w-7 mx-auto rounded-full text-xs font-medium flex items-center justify-center transition-all relative cursor-pointer ${
                      isSelected
                        ? 'bg-[#10B981] text-white font-black shadow-xs ring-2 ring-emerald-200'
                        : isToday
                        ? 'text-emerald-700 font-bold bg-emerald-50 ring-1 ring-emerald-400'
                        : cell.isCurrentMonth
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cell.dayNum}</span>
                    {hasEvents && !isSelected && (
                      <span className="w-1 h-1 rounded-full bg-emerald-500 absolute bottom-0.5 left-1/2 -translate-x-1/2" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 3: Active Emergency Case Alert (Below Calendar & Schedule) */}
          {activeEmergencyCase && (
            <div className="bg-gradient-to-br from-rose-50/80 via-white to-red-50/40 rounded-3xl p-4.5 border-2 border-rose-200/90 shadow-xs space-y-3 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-600 to-red-600" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
                    <AlertOctagon className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-rose-700 tracking-wider">
                      Emergency Alert
                    </span>
                    <h4 className="text-xs font-black text-slate-900 leading-tight">
                      Code STEMI Triage
                    </h4>
                  </div>
                </div>
                <span
                  className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                    activeEmergencyCase.status === 'Attended'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'
                  }`}
                >
                  {activeEmergencyCase.status === 'Attended' ? 'Attended' : 'Casualty Bay 03'}
                </span>
              </div>

              <div className="bg-white p-3 rounded-2xl border border-rose-100 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-slate-900 font-bold">
                    {activeEmergencyCase.patientName}
                  </strong>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {activeEmergencyCase.age}y/{activeEmergencyCase.gender}
                  </span>
                </div>
                <p className="text-[11px] text-rose-700 font-semibold truncate">
                  {activeEmergencyCase.condition}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-50 font-mono">
                  <span>BP: {activeEmergencyCase.vitals.bp}</span>
                  <span className="text-rose-600 font-bold">SpO2: {activeEmergencyCase.vitals.spo2}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {activeEmergencyCase.status !== 'Attended' ? (
                  <button
                    type="button"
                    onClick={attendEmergencyCase}
                    className="w-full py-2 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs transition-all cursor-pointer"
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>Attend Now</span>
                  </button>
                ) : (
                  <div className="w-full py-2 px-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold text-center">
                    ✓ In OT/CCU
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('emergency')}
                  className="w-full py-2 px-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
                >
                  <span>View Case</span>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ======================================================================= */}
        {/* RIGHT COLUMN: The Timeline View matching the picture model              */}
        {/* ======================================================================= */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-7 min-w-0 space-y-6">
          {/* Top Controls: [📅 Today, Oct 8, 2026] on Left + [Day | Week | Month] on Right */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
            {/* Unified Date Navigator Pill */}
            <div className="inline-flex items-center bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden">
              <button
                type="button"
                onClick={handlePrevDay}
                aria-label="Previous day"
                className="px-2.5 py-2 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer border-r border-slate-100"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToday}
                className="px-4 py-2 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <CalendarIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>{datePillLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleNextDay}
                aria-label="Next day"
                className="px-2.5 py-2 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer border-l border-slate-100"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* View Switcher: Day | Week | Month + Reminders Bell */}
            <div className="flex items-center gap-2.5">
              <div className="bg-slate-100/90 p-1 rounded-full border border-slate-200/80 flex items-center gap-1">
                {[
                  { id: 'day', label: 'Day' },
                  { id: 'week', label: 'Week' },
                  { id: 'month', label: 'Month' },
                ].map((tab) => {
                  const isActive = viewMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setViewMode(tab.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer select-none ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/60'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Reminders Bell Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsRemindersOpen(!isRemindersOpen)}
                  className="w-9 h-9 rounded-full border border-slate-200/90 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors cursor-pointer shadow-2xs relative"
                  title="View schedule reminders"
                >
                  <Bell className="w-4 h-4" />
                  {unreadRemindersCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                      {unreadRemindersCount}
                    </span>
                  )}
                </button>

                <RemindersPopover
                  isOpen={isRemindersOpen}
                  onClose={() => setIsRemindersOpen(false)}
                  reminders={remindersList}
                  unreadCount={unreadRemindersCount}
                  onSelectEvent={(ev) => {
                    setIsRemindersOpen(false);
                    if (ev.date) {
                      const [y, m, d] = ev.date.split('-').map(Number);
                      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
                        setCurrentDate(new Date(y, m - 1, d));
                        setMiniCalMonth(new Date(y, m - 1, 1));
                      }
                    }
                    setActiveEventDrawer(ev);
                  }}
                  onMarkAllRead={() => {
                    setEvents((prev) => prev.map((e) => ({ ...e, isRead: true })));
                  }}
                />
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* VIEW RENDERER                                                         */}
          {/* ===================================================================== */}

          {/* 1. DAY VIEW: Exact picture model timeline                             */}
          {viewMode === 'day' && (
            <div className="relative pl-0 sm:pl-2 py-2">
              {/* Continuous vertical timeline line */}
              <div className="absolute left-[72px] sm:left-[88px] top-6 bottom-6 w-[1.5px] bg-slate-200/80 pointer-events-none" />

              <div className="space-y-4">
                {timelineItems.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl">
                    <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-600">
                      No appointments scheduled for this date
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setNewEventDefaults({
                          date: currentDateIso,
                          startTime: '09:00',
                          endTime: '09:30',
                        });
                        setIsNewEventModalOpen(true);
                      }}
                      className="mt-3 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 cursor-pointer"
                    >
                      + Add New Appointment
                    </button>
                  </div>
                ) : (
                  timelineItems.map((item, idx) => {
                    // Item Type: Clinical Break (Tea / Lunch)
                    if (item.type === 'break') {
                      return (
                        <div
                          key={`break-${idx}`}
                          className="flex items-center gap-3 sm:gap-4 relative group"
                        >
                          {/* Time label */}
                          <div className="w-[60px] sm:w-[72px] text-right text-xs font-bold text-slate-400 shrink-0 font-mono">
                            {item.timeLabel}
                          </div>

                          {/* Gray dot */}
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-300 ring-4 ring-slate-100 shrink-0 z-10" />

                          {/* Break Card */}
                          <div className="flex-1 py-2.5 px-4 rounded-2xl bg-white/70 border border-dashed border-slate-200/90 text-center flex items-center justify-center gap-2 text-xs font-medium text-slate-500 shadow-2xs">
                            {item.breakType === 'tea' ? (
                              <Coffee className="w-3.5 h-3.5 text-amber-600" />
                            ) : (
                              <Utensils className="w-3.5 h-3.5 text-rose-500" />
                            )}
                            <span>{item.title}</span>
                          </div>
                        </div>
                      );
                    }

                    // Item Type: Add Appointment Slot
                    if (item.type === 'add_slot') {
                      return (
                        <div
                          key={`slot-${idx}`}
                          className="flex items-center gap-3 sm:gap-4 relative"
                        >
                          {/* Time label */}
                          <div className="w-[60px] sm:w-[72px] text-right text-xs font-bold text-slate-400 shrink-0 font-mono">
                            {item.timeLabel}
                          </div>

                          {/* Light green dot */}
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-50 shrink-0 z-10" />

                          {/* Add appointment slot card */}
                          <div
                            onClick={() => {
                              setNewEventDefaults({
                                date: currentDateIso,
                                startTime: '11:00',
                                endTime: '11:30',
                              });
                              setIsNewEventModalOpen(true);
                            }}
                            className="flex-1 py-2.5 px-4 rounded-2xl bg-[#F0FDF4]/60 hover:bg-[#F0FDF4] border border-dashed border-[#86EFAC] text-center flex items-center justify-center gap-1.5 text-xs font-bold text-[#16A34A] transition-all cursor-pointer shadow-2xs"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Appointment (30 min)</span>
                          </div>
                        </div>
                      );
                    }

                    // Item Type: Patient Appointment Card
                    const ev = item.data;
                    const duration = getEventDuration(ev);
                    const isInProgress =
                      (ev.status || '').toLowerCase() === 'in progress' ||
                      (ev.status || '').toLowerCase() === 'in-progress';
                    const isCompleted =
                      (ev.status || '').toLowerCase() === 'completed';

                    return (
                      <div
                        key={ev.id || idx}
                        className="flex items-center gap-3 sm:gap-4 relative group"
                      >
                        {/* Time label on left */}
                        <div className="w-[60px] sm:w-[72px] text-right text-xs font-bold text-slate-600 shrink-0 font-mono">
                          {item.timeLabel}
                        </div>

                        {/* Dot indicator */}
                        <div
                          className={`w-2.5 h-2.5 rounded-full shrink-0 z-10 transition-transform ${
                            isInProgress
                              ? 'bg-[#10B981] ring-4 ring-emerald-100 scale-110'
                              : isCompleted
                              ? 'bg-[#10B981] ring-4 ring-emerald-100'
                              : 'bg-[#F59E0B] ring-4 ring-amber-100'
                          }`}
                        />

                        {/* Appointment Card */}
                        <div
                          onClick={() => setActiveEventDrawer(ev)}
                          className={`flex-1 bg-white rounded-2xl p-3.5 sm:p-4 border transition-all duration-150 flex items-center justify-between gap-3 shadow-2xs cursor-pointer relative ${
                            isInProgress
                              ? 'border-[#10B981] ring-1 ring-[#10B981]/30 bg-white'
                              : 'border-slate-200/90 hover:border-emerald-300 hover:shadow-xs'
                          }`}
                        >
                          {/* Left: Patient Avatar & Details */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {renderPatientAvatar(ev.patientName, ev.patientAvatar)}

                            <div className="min-w-0 flex-1">
                              <h4 className="text-[14px] font-bold text-slate-900 truncate">
                                {ev.patientName || ev.title}
                              </h4>
                              <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5 truncate">
                                <span>{ev.title}</span>
                                <span className="text-slate-300">•</span>
                                <span className="font-mono text-[11px] text-slate-400">
                                  {duration}
                                </span>
                              </p>
                            </div>
                          </div>

                          {/* Right: Status badge & Action options */}
                          <div className="flex items-center gap-2 shrink-0">
                            {renderStatusBadge(ev.status)}

                            {/* Option dots menu */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(
                                    openCardMenuId === ev.id ? null : ev.id
                                  );
                                }}
                                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                                aria-label="Appointment options"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>

                              {openCardMenuId === ev.id && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute right-0 top-8 w-44 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-30 text-xs font-semibold"
                                >
                                  <button
                                    onClick={() => {
                                      setOpenCardMenuId(null);
                                      setActiveEventDrawer(ev);
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                  >
                                    View Details
                                  </button>
                                  {ev.patientId && (
                                    <button
                                      onClick={() => {
                                        setOpenCardMenuId(null);
                                        startConsultationForPatient(ev.patientId);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-emerald-700 hover:bg-emerald-50 flex items-center gap-2"
                                    >
                                      Start Consultation
                                    </button>
                                  )}
                                  <button
                                    onClick={() => {
                                      setOpenCardMenuId(null);
                                      setRescheduleTarget(ev);
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                  >
                                    Reschedule
                                  </button>
                                  <button
                                    onClick={() => {
                                      setOpenCardMenuId(null);
                                      handleCancelEvent(ev);
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                                  >
                                    Cancel Booking
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* 2. WEEK VIEW: Multi-day Weekly Roster                            */}
          {viewMode === 'week' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
                {Array.from({ length: 7 }, (_, i) => {
                  const curr = new Date(currentDate);
                  const day = curr.getDay();
                  const sun = new Date(curr);
                  sun.setDate(curr.getDate() - day + i);
                  const iso = formatIsoDate(sun);
                  const isToday = iso === formatIsoDate(new Date());
                  const isSelected = iso === currentDateIso;
                  const dayEvents = filteredEvents.filter(
                    (e) => e.date === iso && e.status !== 'Cancelled'
                  );

                  return (
                    <div
                      key={iso}
                      onClick={() => setCurrentDate(sun)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-h-[140px] ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-200'
                          : 'border-slate-200/80 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-400">
                            {sun.toLocaleDateString('en-US', { weekday: 'short' })}
                          </span>
                          {isToday && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          )}
                        </div>
                        <div className="text-base font-black text-slate-900 mt-0.5">
                          {sun.getDate()}
                        </div>
                      </div>

                      <div className="space-y-1 mt-2">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveEventDrawer(ev);
                            }}
                            className="p-1 rounded-lg text-[10px] font-semibold bg-slate-100 text-slate-700 truncate"
                          >
                            {ev.startTime} {ev.patientName || ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[9px] font-bold text-emerald-700">
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                        {dayEvents.length === 0 && (
                          <div className="text-[10px] text-slate-300 italic">
                            No events
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. MONTH VIEW: Chronological Agenda Roster                        */}
          {viewMode === 'month' && (
            <div className="space-y-4">
              {(() => {
                const groupedByDate = filteredEvents.reduce((acc, ev) => {
                  acc[ev.date] = acc[ev.date] || [];
                  acc[ev.date].push(ev);
                  return acc;
                }, {});

                const sortedDates = Object.keys(groupedByDate).sort();

                if (sortedDates.length === 0) {
                  return (
                    <div className="text-center py-12 text-slate-400 text-xs">
                      No events found matching your active filters.
                    </div>
                  );
                }

                return sortedDates.map((dateStr) => {
                  const dayEvents = groupedByDate[dateStr];
                  const dObj = new Date(dateStr + 'T00:00:00');
                  const dateTitle = dObj.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  });
                  const isToday = dateStr === formatIsoDate(new Date());

                  return (
                    <div key={dateStr} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold ${
                            isToday ? 'text-emerald-700' : 'text-slate-600'
                          }`}
                        >
                          {dateTitle}
                        </span>
                        {isToday && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                            TODAY
                          </span>
                        )}
                        <div className="flex-1 h-px bg-slate-100" />
                        <span className="text-[11px] font-mono text-slate-400">
                          {dayEvents.length} events
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {dayEvents.map((ev) => (
                          <div
                            key={ev.id}
                            onClick={() => setActiveEventDrawer(ev)}
                            className="p-3 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{formatTime12h(ev.startTime)}</span>
                              </div>
                              <h5 className="text-xs font-bold text-slate-900 truncate mt-1">
                                {ev.patientName || ev.title}
                              </h5>
                              <p className="text-[11px] text-slate-400 truncate">
                                {ev.title}
                              </p>
                            </div>
                            {renderStatusBadge(ev.status)}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODALS & DRAWERS (Preserving All Matter)                                  */}
      {/* ========================================================================= */}

      {/* 1. Right-side Event Details Drawer */}
      <EventDetailsDrawer
        event={activeEventDrawer}
        isOpen={Boolean(activeEventDrawer)}
        onClose={() => setActiveEventDrawer(null)}
        onUpdateEvent={handleUpdateEvent}
        onReschedule={(ev) => {
          setActiveEventDrawer(null);
          setRescheduleTarget(ev);
        }}
        onCancelEvent={(ev) => {
          setActiveEventDrawer(null);
          handleCancelEvent(ev);
        }}
        onStartConsultation={(patId) => {
          setActiveEventDrawer(null);
          startConsultationForPatient(patId);
        }}
      />

      {/* 2. New Event Modal */}
      <NewEventModal
        isOpen={isNewEventModalOpen}
        onClose={() => setIsNewEventModalOpen(false)}
        onAddEvent={handleAddEvent}
        initialDate={newEventDefaults.date}
        initialStartTime={newEventDefaults.startTime}
        initialEndTime={newEventDefaults.endTime}
      />

      {/* 3. Reschedule Modal */}
      <RescheduleModal
        event={rescheduleTarget}
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        onConfirmReschedule={handleConfirmReschedule}
        allEvents={events}
      />

      {/* 4. Day Events Modal */}
      <DayEventsModal
        isOpen={dayEventsTarget.isOpen}
        date={dayEventsTarget.date}
        events={dayEventsTarget.events}
        onClose={() =>
          setDayEventsTarget({ isOpen: false, date: '', events: [] })
        }
        onSelectEvent={(ev) => setActiveEventDrawer(ev)}
        onAddNewEvent={(d) => {
          setNewEventDefaults({
            date: d,
            startTime: '09:00',
            endTime: '09:30',
          });
          setIsNewEventModalOpen(true);
        }}
      />
    </div>
  );
};
