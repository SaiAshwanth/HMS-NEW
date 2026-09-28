import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { EVENT_TYPES, INITIAL_SCHEDULE_EVENTS } from '../data/mockScheduleData';
import { EventChip } from '../components/schedule/EventChip';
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
  MapPin,
  CheckCircle2,
  Stethoscope,
  Menu,
  X,
  Filter,
  ArrowRight,
  Info,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react';

export const SchedulePage = ({
  embedded = false,
  isFullWidth = false,
  onToggleFullWidth,
}) => {
  const { addToast, startConsultationForPatient } = useDoctorStore();

  // Local storage for view mode (default: 'week')
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('doctor_calendar_view') || 'week';
  });

  useEffect(() => {
    localStorage.setItem('doctor_calendar_view', viewMode);
  }, [viewMode]);

  // Hours range mode: 'clinical' (8 AM - 8 PM) or 'all' (24 hours)
  const [hoursMode, setHoursMode] = useState(embedded ? 'clinical' : 'all');

  // Compact row height: 46px when embedded (much shorter), 56px when full
  const HOUR_HEIGHT = embedded ? 46 : 56;

  // Current calendar anchor date (Default anchor: Monday, Sep 28, 2026)
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 8, 28)); // Sep is month 8 in JS

  // Events collection
  const [events, setEvents] = useState(INITIAL_SCHEDULE_EVENTS);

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

  // Responsive sidebar drawer state for mobile (< 768px)
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);

  // Interactive Modals and Drawers
  const [activeEventDrawer, setActiveEventDrawer] = useState(null);
  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState(false);
  const [newEventDefaults, setNewEventDefaults] = useState({
    date: '2026-09-28',
    startTime: '09:00',
    endTime: '10:00',
  });
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [dayEventsTarget, setDayEventsTarget] = useState({
    isOpen: false,
    date: '',
    events: [],
  });

  // Reminders Popover & Bell state
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [unreadRemindersCount, setUnreadRemindersCount] = useState(3);

  // Auto-scroll time grid smoothly
  const timeGridRef = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (timeGridRef.current && (viewMode === 'week' || viewMode === 'day')) {
        if (hoursMode === 'all') {
          // Scroll to ~8:30 AM
          timeGridRef.current.scrollTo({
            top: 8.5 * HOUR_HEIGHT,
            behavior: 'smooth',
          });
        } else {
          // In clinical mode, starts right at 8:00 AM (top 0)
          timeGridRef.current.scrollTo({
            top: 0,
            behavior: 'smooth',
          });
        }
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [viewMode, hoursMode, HOUR_HEIGHT]);

  // Handle type filter toggle
  const toggleEventType = (typeId) => {
    setSelectedTypes((prev) => ({
      ...prev,
      [typeId]: !prev[typeId],
    }));
  };

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      // 1. Event Type Filter
      if (!selectedTypes[ev.type]) return false;

      // 2. Search Query Filter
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
  }, [events, selectedTypes, searchQuery]);

  // Next 24 Hours Reminders (from 2026-09-28 14:00 onwards)
  const next24HoursEvents = useMemo(() => {
    return events
      .filter((ev) => {
        if (ev.status === 'Cancelled') return false;
        if (!selectedTypes[ev.type]) return false;
        return ev.date === '2026-09-28' || ev.date === '2026-09-29';
      })
      .slice(0, 3);
  }, [events, selectedTypes]);

  // Date Navigation handlers
  const handlePrev = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewMode === 'day') {
        d.setDate(d.getDate() - 1);
      } else if (viewMode === 'week') {
        d.setDate(d.getDate() - 7);
      } else if (viewMode === 'month') {
        d.setMonth(d.getMonth() - 1);
      }
      return d;
    });
  };

  const handleNext = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewMode === 'day') {
        d.setDate(d.getDate() + 1);
      } else if (viewMode === 'week') {
        d.setDate(d.getDate() + 7);
      } else if (viewMode === 'month') {
        d.setMonth(d.getMonth() + 1);
      }
      return d;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date(2026, 8, 28)); // Jump back to Monday, Sep 28, 2026
  };

  // Date format string for Top Toolbar
  const dateToolbarLabel = useMemo(() => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }

    if (viewMode === 'month') {
      return currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
    }

    // Week view: calculate Sunday to Saturday
    const curr = new Date(currentDate);
    const day = curr.getDay(); // 0 is Sun
    const sun = new Date(curr);
    sun.setDate(curr.getDate() - day);
    const sat = new Date(sun);
    sat.setDate(sun.getDate() + 6);

    const sunMonth = sun.toLocaleDateString('en-US', { month: 'short' });
    const satMonth = sat.toLocaleDateString('en-US', { month: 'short' });

    if (sunMonth === satMonth) {
      return `${sunMonth} ${sun.getDate()} – ${sat.getDate()}, ${sat.getFullYear()}`;
    } else {
      return `${sunMonth} ${sun.getDate()} – ${satMonth} ${sat.getDate()}, ${sat.getFullYear()}`;
    }
  }, [currentDate, viewMode]);

  // Week View Days Array (7 days: Sun to Sat)
  const weekDays = useMemo(() => {
    const curr = new Date(currentDate);
    const day = curr.getDay();
    const sun = new Date(curr);
    sun.setDate(curr.getDate() - day);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sun);
      d.setDate(sun.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const isToday = iso === '2026-09-28';
      days.push({
        dateObj: d,
        iso,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        isToday,
      });
    }
    return days;
  }, [currentDate]);

  // Month View Days Matrix (Sun-Sat 7 cols, 5-6 rows)
  const monthMatrix = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startDayIndex = firstDayOfMonth.getDay(); // 0 is Sun
    const totalDays = lastDayOfMonth.getDate();

    // Previous month filler days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const cells = [];

    for (let i = startDayIndex - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 1, d);
      const iso = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(prevDate.getDate()).padStart(2, '0')}`;
      cells.push({
        dateNum: d,
        iso,
        isCurrentMonth: false,
        isToday: iso === '2026-09-28',
      });
    }

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      const iso = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
      cells.push({
        dateNum: d,
        iso,
        isCurrentMonth: true,
        isToday: iso === '2026-09-28',
      });
    }

    // Next month filler days (fill up to 35 or 42)
    const targetLength = cells.length > 35 ? 42 : 35;
    let nextMonthDay = 1;
    while (cells.length < targetLength) {
      const nextDate = new Date(year, month + 1, nextMonthDay);
      const iso = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(nextDate.getDate()).padStart(2, '0')}`;
      cells.push({
        dateNum: nextMonthDay,
        iso,
        isCurrentMonth: false,
        isToday: iso === '2026-09-28',
      });
      nextMonthDay++;
    }

    return cells;
  }, [currentDate]);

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
    addToast(`Booking rescheduled to ${newSchedule.date} (${newSchedule.startTime}–${newSchedule.endTime})`, 'success');
  };

  const handleCancelEvent = (event) => {
    if (window.confirm(`Are you sure you want to cancel "${event.title}"?`)) {
      handleUpdateEvent(event.id, { status: 'Cancelled' });
      addToast(`Booking for "${event.title}" cancelled`, 'info');
    }
  };

  // Click on empty slot to create event
  const handleSlotClick = (dateStr, hourNum) => {
    const formattedHour = String(hourNum).padStart(2, '0') + ':00';
    const endHour = String(hourNum + 1).padStart(2, '0') + ':00';
    setNewEventDefaults({
      date: dateStr,
      startTime: formattedHour,
      endTime: endHour,
    });
    setIsNewEventModalOpen(true);
  };

  // Hours array based on hoursMode ('clinical' = 8 AM to 8 PM, 'all' = 24h)
  const HOURS = useMemo(() => {
    if (hoursMode === 'clinical') {
      return Array.from({ length: 13 }, (_, i) => i + 8); // 8, 9, ..., 20
    }
    return Array.from({ length: 24 }, (_, i) => i);
  }, [hoursMode]);

  const startHour = hoursMode === 'clinical' ? 8 : 0;

  // Format hour label (e.g. 9 AM, 12 PM, 4 PM)
  const formatHourLabel = (h) => {
    if (h === 0) return '12 AM';
    if (h === 12) return '12 PM';
    return h > 12 ? `${h - 12} PM` : `${h} AM`;
  };

  // Overlapping Event Layout Engine for Week & Day Views
  const computeEventLayout = (dayEvents) => {
    const timedEvents = dayEvents
      .filter((e) => !e.allDay && e.status !== 'Cancelled')
      .map((e) => {
        const [sh, sm] = (e.startTime || '09:00').split(':').map(Number);
        const [eh, em] = (e.endTime || '10:00').split(':').map(Number);
        return {
          ...e,
          startMin: sh * 60 + sm,
          endMin: eh * 60 + em,
        };
      })
      .sort((a, b) => a.startMin - b.startMin || (b.endMin - a.endMin));

    const columns = [];
    timedEvents.forEach((ev) => {
      let placed = false;
      for (let i = 0; i < columns.length; i++) {
        const last = columns[i][columns[i].length - 1];
        if (last.endMin <= ev.startMin) {
          columns[i].push(ev);
          ev.colIndex = i;
          placed = true;
          break;
        }
      }
      if (!placed) {
        ev.colIndex = columns.length;
        columns.push([ev]);
      }
    });

    timedEvents.forEach((ev) => {
      const overlaps = timedEvents.filter(
        (o) => Math.max(ev.startMin, o.startMin) < Math.min(ev.endMin, o.endMin)
      );
      ev.totalCols = Math.max(...overlaps.map((o) => o.colIndex + 1), 1);
    });

    return timedEvents;
  };

  // Render Sidebar Component Content (Used for both Desktop & Mobile Drawer)
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Title & Subtitle */}
      <div className="p-5 border-b border-[#E5E7EB]">
        <h1 className="text-[16px] font-bold text-[#111827] tracking-tight leading-tight">
          Schedule & Reminders
        </h1>
        <p className="text-xs text-gray-500 font-medium mt-0.5">Doctor Portal</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Search Input */}
        <div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, ID, title..."
              className="w-full text-xs pl-8 pr-7 py-2 rounded-lg border border-[#D1D5DB] focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent outline-none bg-gray-50/60 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Section: EVENT TYPES */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              EVENT TYPES
            </span>
            <button
              onClick={() => {
                const allSelected = Object.values(selectedTypes).every(Boolean);
                const nextVal = !allSelected;
                setSelectedTypes({
                  consultation: nextVal,
                  opd: nextVal,
                  surgery: nextVal,
                  followup: nextVal,
                  ward_round: nextVal,
                  meeting: nextVal,
                  personal: nextVal,
                });
              }}
              className="text-[10px] text-[#1E40AF] font-bold hover:underline"
            >
              {Object.values(selectedTypes).every(Boolean) ? 'Hide All' : 'Select All'}
            </button>
          </div>

          <div className="space-y-2">
            {Object.values(EVENT_TYPES).map((type) => {
              const isChecked = selectedTypes[type.id];
              return (
                <label
                  key={type.id}
                  className="flex items-center justify-between group cursor-pointer hover:bg-gray-50/80 px-1 py-1 rounded-md transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleEventType(type.id)}
                      className="rounded border-gray-300 text-[#1E40AF] focus:ring-[#1E40AF] cursor-pointer"
                    />
                    <span
                      className="w-3 h-3 rounded-[3px] shrink-0"
                      style={{ backgroundColor: type.swatch }}
                    />
                    <span
                      className={`text-xs ${
                        isChecked ? 'text-gray-800 font-semibold' : 'text-gray-400 line-through'
                      }`}
                    >
                      {type.label}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-gray-400 group-hover:text-gray-600">
                    {events.filter((e) => e.type === type.id && e.status !== 'Cancelled').length}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Section: NEXT 24 HOURS */}
        <div className="space-y-3 pt-3 border-t border-[#E5E7EB]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              NEXT 24 HOURS
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-50 text-[#1E40AF]">
              {next24HoursEvents.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {next24HoursEvents.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No events in the next 24 hours.</p>
            ) : (
              next24HoursEvents.map((ev) => {
                const typeConfig = EVENT_TYPES[ev.type] || EVENT_TYPES.consultation;
                const isToday = ev.date === '2026-09-28';
                return (
                  <div
                    key={ev.id}
                    onClick={() => setActiveEventDrawer(ev)}
                    style={{
                      backgroundColor: typeConfig.chipBg,
                      color: typeConfig.chipText,
                      borderColor: typeConfig.chipBorder,
                    }}
                    className="p-3 rounded-xl border transition-all hover:shadow-xs hover:brightness-95 cursor-pointer space-y-1"
                  >
                    <div className="text-[12px] font-bold leading-tight line-clamp-1">
                      {ev.title}
                    </div>
                    <div className="text-[11px] opacity-90 flex items-center gap-1 font-medium truncate">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>
                        {isToday ? 'Today' : 'Tomorrow'}, {ev.startTime} · {ev.location || 'Suite'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Sidebar Footer with Broadcast Status */}
      <div className="p-4 border-t border-[#E5E7EB] bg-gray-50/50 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-[11px]">Telemetry Live</span>
        </div>
        <span className="text-[10px] font-mono text-gray-400">Asia/Kolkata</span>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-white rounded-3xl border border-[#E5E7EB] shadow-xs overflow-hidden flex flex-col select-none ${
        embedded
          ? isFullWidth
            ? 'min-h-[540px] h-[580px]'
            : 'min-h-[440px] h-[480px]'
          : 'min-h-[calc(100vh-140px)]'
      }`}
    >
      {/* ========================================================================= */}
      {/* TWO-COLUMN LAYOUT: 240px Left Sidebar + Main Content Area                 */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col md:flex-row min-w-0">
        {/* Desktop Left Sidebar (240px wide, white, 1px right border) */}
        {(!embedded || isFullWidth) && (
          <aside className="hidden md:block w-[240px] shrink-0 border-r border-[#E5E7EB] bg-white h-auto">
            {renderSidebarContent()}
          </aside>
        )}

        {/* Slide-over Drawer for Left Sidebar (< 768px or embedded without full width) */}
        {isSidebarMobileOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              onClick={() => setIsSidebarMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <div className="relative w-[280px] max-w-[85vw] h-full bg-white z-10 shadow-2xl flex flex-col">
              <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between bg-gray-50">
                <span className="text-xs font-bold text-gray-700">Calendar Filters & Agenda</span>
                <button
                  onClick={() => setIsSidebarMobileOpen(false)}
                  className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {renderSidebarContent()}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MAIN AREA (#F9FAFB background)                                            */}
        {/* ========================================================================= */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#F9FAFB]">
          {/* TOP TOOLBAR: Compact, 60px tall, 1px bottom border */}
          <header className="h-[60px] bg-white border-b border-[#E5E7EB] px-3 sm:px-5 flex items-center justify-between shrink-0 gap-2 select-none relative z-20">
            {/* Left Controls: Filter, [< Today >], Date Label */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              {/* Filter / Menu button for mobile or compact embedded view */}
              <button
                type="button"
                onClick={() => setIsSidebarMobileOpen(true)}
                className={`${!embedded || isFullWidth ? 'md:hidden' : ''} flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold transition-all shadow-2xs cursor-pointer`}
                aria-label="Open schedule filters"
              >
                <Filter className="w-3.5 h-3.5 text-[#1E40AF]" />
                <span className="hidden sm:inline">Filters</span>
              </button>

              {/* Grouped [< Today >] pill */}
              <div className="inline-flex items-center rounded-xl border border-gray-200 bg-gray-50/80 p-0.5 shadow-2xs shrink-0">
                <button
                  onClick={handlePrev}
                  aria-label="Previous period"
                  className="w-7 h-7 rounded-lg hover:bg-white text-gray-700 flex items-center justify-center transition-all hover:shadow-xs active:scale-95 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleToday}
                  className="px-2 py-1 text-xs font-bold text-gray-800 hover:bg-white rounded-lg transition-all hover:shadow-xs active:scale-95 cursor-pointer"
                >
                  Today
                </button>
                <button
                  onClick={handleNext}
                  aria-label="Next period"
                  className="w-7 h-7 rounded-lg hover:bg-white text-gray-700 flex items-center justify-center transition-all hover:shadow-xs active:scale-95 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Date Label: NEVER truncated */}
              <h2 className="text-xs sm:text-sm md:text-base font-black text-gray-900 tracking-tight truncate pl-1">
                {dateToolbarLabel}
              </h2>
            </div>

            {/* Right Controls: Hours mode, Day | Week | Month, New Booking, Bell, Full width */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Clinic 8A-8P vs 24h Toggle */}
              <div className="hidden sm:inline-flex items-center bg-gray-100 p-0.5 rounded-xl border border-gray-200 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setHoursMode('clinical')}
                  className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                    hoursMode === 'clinical'
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  title="Daytime clinical hours (8 AM - 8 PM)"
                >
                  Clinic 8A–8P
                </button>
                <button
                  type="button"
                  onClick={() => setHoursMode('all')}
                  className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                    hoursMode === 'all'
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  title="Full 24-hour schedule"
                >
                  24h
                </button>
              </div>

              {/* Segmented Control (Day | Week | Month) with Framer Motion layoutId */}
              <div className="bg-gray-100 p-0.5 rounded-xl border border-gray-200 flex items-center relative">
                {['day', 'week', 'month'].map((mode) => {
                  const isActive = viewMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={`relative px-2.5 sm:px-3 py-1 text-xs font-bold capitalize transition-colors z-10 cursor-pointer ${
                        isActive ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeCalendarViewTab"
                          className="absolute inset-0 bg-[#1E40AF] rounded-lg shadow-xs"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        />
                      )}
                      <span className="relative z-10">{mode}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick "+ New Event" button */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setNewEventDefaults({
                    date: '2026-09-28',
                    startTime: '09:00',
                    endTime: '10:00',
                  });
                  setIsNewEventModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1E40AF] hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Booking</span>
              </motion.button>

              {/* Bell Icon Button with Red Unread-Count Badge */}
              <div className="relative">
                <button
                  onClick={() => setIsRemindersOpen(!isRemindersOpen)}
                  aria-label="View notifications and reminders"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center justify-center transition-colors relative shadow-2xs cursor-pointer"
                >
                  <Bell className="w-4 h-4 text-gray-700" />
                  {unreadRemindersCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                      {unreadRemindersCount}
                    </span>
                  )}
                </button>

                {/* Reminders Dropdown Popover */}
                <RemindersPopover
                  isOpen={isRemindersOpen}
                  onClose={() => setIsRemindersOpen(false)}
                  reminders={next24HoursEvents}
                  unreadCount={unreadRemindersCount}
                  onSelectEvent={(ev) => setActiveEventDrawer(ev)}
                  onMarkAllRead={() => {
                    setUnreadRemindersCount(0);
                    addToast('All reminders marked as read', 'info');
                  }}
                />
              </div>

              {/* Optional Full Width / Column Toggle */}
              {onToggleFullWidth && (
                <button
                  type="button"
                  onClick={onToggleFullWidth}
                  title={isFullWidth ? 'Collapse to Column' : 'Expand to Full Width'}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                >
                  {isFullWidth ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              )}
            </div>
          </header>

          {/* ======================================================================= */}
          {/* VIEW RENDERER: WEEK VIEW | MONTH VIEW | DAY VIEW                        */}
          {/* ======================================================================= */}

          {/* 1. WEEK VIEW */}
          {viewMode === 'week' && (
            <div className="flex-1 flex flex-col min-h-0 bg-white overflow-hidden">
              {/* Header Row: Empty left gutter + Sun-Sat columns */}
              <div className="flex border-b border-[#E5E7EB] bg-white shrink-0 pr-[17px]">
                <div className="w-[54px] shrink-0 border-r border-[#E5E7EB] p-1.5 bg-gray-50/50" />
                <div className="flex-1 grid grid-cols-7 divide-x divide-[#E5E7EB]">
                  {weekDays.map((d) => (
                    <div
                      key={d.iso}
                      className={`py-2 px-1 text-center transition-colors relative ${
                        d.isToday
                          ? 'bg-gradient-to-b from-blue-50/70 via-blue-50/20 to-transparent border-b-2 border-[#1E40AF]'
                          : 'hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-center gap-1">
                        <span>{d.dayName}</span>
                        {d.isToday && (
                          <span className="px-1.5 py-0.2 rounded-full bg-[#1E40AF] text-white text-[9px] font-black tracking-wide shadow-xs animate-pulse">
                            TODAY
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[16px] sm:text-[18px] font-black mt-0.5 ${
                          d.isToday ? 'text-[#1E40AF]' : 'text-gray-900'
                        }`}
                      >
                        {d.dayNum}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* "ALL DAY" Strip under header */}
              <div className="flex border-b border-[#E5E7EB] bg-gray-50/60 shrink-0 text-xs pr-[17px]">
                <div className="w-[54px] shrink-0 border-r border-[#E5E7EB] p-1.5 flex items-center justify-center font-bold text-[9px] text-gray-400 uppercase tracking-wider">
                  ALL DAY
                </div>
                <div className="flex-1 grid grid-cols-7 divide-x divide-[#E5E7EB] p-1 min-h-[32px] items-center">
                  {weekDays.map((d) => {
                    const allDayEvts = filteredEvents.filter(
                      (e) => e.date === d.iso && e.allDay && e.status !== 'Cancelled'
                    );
                    return (
                      <div key={d.iso} className="px-1 space-y-1">
                        {allDayEvts.map((ev) => (
                          <EventChip
                            key={ev.id}
                            event={ev}
                            isCompact={true}
                            onClick={() => setActiveEventDrawer(ev)}
                          />
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Time Grid with left gutter and compact hour rows */}
              <div
                ref={timeGridRef}
                className="flex-1 overflow-y-auto overflow-x-hidden relative"
              >
                <div className="flex min-w-[650px] relative">
                  {/* Left gutter of hour labels */}
                  <div className="w-[54px] shrink-0 border-r border-[#E5E7EB] select-none bg-white z-10">
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        style={{ height: `${HOUR_HEIGHT}px` }}
                        className="border-b border-gray-100 pr-1.5 text-right text-[10px] font-mono text-gray-400 pt-0.5"
                      >
                        {formatHourLabel(h)}
                      </div>
                    ))}
                  </div>

                  {/* 7 Day Columns with absolute positioned events */}
                  <div className="flex-1 grid grid-cols-7 divide-x divide-[#E5E7EB] relative">
                    {weekDays.map((d) => {
                      const dayEvents = filteredEvents.filter(
                        (e) => e.date === d.iso && !e.allDay
                      );
                      const laidOutEvents = computeEventLayout(dayEvents);

                      return (
                        <div
                          key={d.iso}
                          className={`relative select-none ${
                            d.isToday ? 'bg-blue-50/15' : 'bg-transparent'
                          }`}
                        >
                          {/* Hour slot background lines & click target */}
                          {HOURS.map((h) => (
                            <div
                              key={h}
                              onClick={() => handleSlotClick(d.iso, h)}
                              style={{ height: `${HOUR_HEIGHT}px` }}
                              className="border-b border-gray-100 hover:bg-blue-50/30 cursor-pointer transition-colors group relative"
                            >
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="text-[9px] font-bold text-[#1E40AF] bg-white/95 border border-blue-200 px-1 py-0.2 rounded shadow-2xs">
                                  + Slot
                                </span>
                              </div>
                            </div>
                          ))}

                          {/* Red Current Time Line with Pulsing Radar Beacon */}
                          {d.isToday && (
                            <div
                              style={{
                                top: `${((14 + 40 / 60) - startHour) * HOUR_HEIGHT}px`,
                              }}
                              className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                            >
                              <div className="relative flex items-center justify-center">
                                <span className="relative flex h-3 w-3 -ml-1.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600 shadow-xs"></span>
                                </span>
                              </div>
                              <div className="h-[2px] bg-gradient-to-r from-rose-600 via-rose-500 to-rose-400/60 w-full shadow-2xs" />
                            </div>
                          )}

                          {/* Absolutely positioned events with side-by-side overlap splitting */}
                          {laidOutEvents.map((ev) => {
                            const top = ((ev.startMin - startHour * 60) / 60) * HOUR_HEIGHT;
                            const height = Math.max(26, ((ev.endMin - ev.startMin) / 60) * HOUR_HEIGHT - 2);
                            const widthPercent = 100 / ev.totalCols;
                            const leftPercent = (ev.colIndex * 100) / ev.totalCols;

                            return (
                              <div
                                key={ev.id}
                                style={{
                                  position: 'absolute',
                                  top: `${top}px`,
                                  height: `${height}px`,
                                  left: `calc(${leftPercent}% + 2px)`,
                                  width: `calc(${widthPercent}% - 4px)`,
                                  zIndex: 15,
                                }}
                              >
                                <EventChip
                                  event={ev}
                                  onClick={() => setActiveEventDrawer(ev)}
                                  className="w-full h-full"
                                />
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. MONTH VIEW (as in Month_view.pdf) */}
          {viewMode === 'month' && (
            <div className="flex-1 flex flex-col min-h-0 bg-white overflow-y-auto">
              {/* Day of Week Headers (Sun–Sat) */}
              <div className="grid grid-cols-7 border-b border-[#E5E7EB] bg-white sticky top-0 z-10 text-center py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>

              {/* 5-6 Week Rows Grid */}
              <div className="flex-1 grid grid-cols-7 auto-rows-fr divide-x divide-y divide-[#E5E7EB] bg-[#E5E7EB]">
                {monthMatrix.map((cell, idx) => {
                  const dayEvents = filteredEvents.filter((e) => e.date === cell.iso);
                  const visibleEvents = dayEvents.slice(0, 3);
                  const overflowCount = dayEvents.length - visibleEvents.length;

                  return (
                    <div
                      key={idx}
                      onClick={() => handleSlotClick(cell.iso, 9)}
                      className={`min-h-[120px] p-2 flex flex-col justify-between transition-colors cursor-pointer ${
                        cell.isToday
                          ? 'bg-[#EFF6FF]'
                          : cell.isCurrentMonth
                          ? 'bg-white hover:bg-gray-50/70'
                          : 'bg-gray-50/70 text-gray-400'
                      }`}
                    >
                      {/* Top Bar: Date Number */}
                      <div className="flex items-center justify-between mb-1">
                        {cell.isToday ? (
                          <span className="w-7 h-7 rounded-full bg-[#1E40AF] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                            {cell.dateNum}
                          </span>
                        ) : (
                          <span
                            className={`text-xs font-semibold ${
                              cell.isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                            }`}
                          >
                            {cell.dateNum}
                          </span>
                        )}

                        {dayEvents.length > 0 && (
                          <span className="text-[10px] font-mono font-semibold text-gray-400">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      {/* Event Chips (Up to 3) */}
                      <div className="space-y-1 flex-1">
                        {visibleEvents.map((ev) => (
                          <EventChip
                            key={ev.id}
                            event={ev}
                            isCompact={true}
                            onClick={() => setActiveEventDrawer(ev)}
                          />
                        ))}
                      </div>

                      {/* "+N more" link */}
                      {overflowCount > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDayEventsTarget({
                              isOpen: true,
                              date: cell.iso,
                              events: dayEvents,
                            });
                          }}
                          className="text-[11px] font-semibold text-[#1E40AF] hover:underline text-left pt-1 block"
                        >
                          +{overflowCount} more
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. DAY VIEW */}
          {viewMode === 'day' && (
            <div className="flex-1 flex flex-col lg:flex-row min-h-0 bg-white overflow-hidden">
              {/* Day Time Grid */}
              <div
                ref={timeGridRef}
                className="flex-1 overflow-y-auto overflow-x-hidden relative border-r border-[#E5E7EB]"
              >
                <div className="flex min-w-[500px]">
                  {/* Left hour labels */}
                  <div className="w-[54px] shrink-0 border-r border-[#E5E7EB] bg-white select-none">
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        style={{ height: `${HOUR_HEIGHT}px` }}
                        className="border-b border-gray-100 pr-1.5 text-right text-[10px] font-mono text-gray-400 pt-0.5"
                      >
                        {formatHourLabel(h)}
                      </div>
                    ))}
                  </div>

                  {/* Single Day Column */}
                  <div className="flex-1 relative">
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        onClick={() =>
                          handleSlotClick(
                            currentDate.toISOString().split('T')[0],
                            h
                          )
                        }
                        style={{ height: `${HOUR_HEIGHT}px` }}
                        className="border-b border-gray-100 hover:bg-blue-50/30 cursor-pointer transition-colors group relative"
                      >
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="text-[10px] font-bold text-[#1E40AF] bg-white/95 border border-blue-200 px-2 py-0.5 rounded shadow-2xs">
                            + Book Slot
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Red line for current time with pulsing radar beacon */}
                    <div
                      style={{ top: `${((14 + 40 / 60) - startHour) * HOUR_HEIGHT}px` }}
                      className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                    >
                      <div className="relative flex items-center justify-center">
                        <span className="relative flex h-3 w-3 -ml-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600 shadow-xs"></span>
                        </span>
                      </div>
                      <div className="h-[2px] bg-gradient-to-r from-rose-600 via-rose-500 to-rose-400/60 w-full shadow-2xs" />
                    </div>

                    {/* Day Events */}
                    {computeEventLayout(
                      filteredEvents.filter(
                        (e) =>
                          e.date === currentDate.toISOString().split('T')[0] &&
                          !e.allDay
                      )
                    ).map((ev) => {
                      const top = ((ev.startMin - startHour * 60) / 60) * HOUR_HEIGHT;
                      const height = Math.max(
                        28,
                        ((ev.endMin - ev.startMin) / 60) * HOUR_HEIGHT - 2
                      );
                      const widthPercent = 100 / ev.totalCols;
                      const leftPercent = (ev.colIndex * 100) / ev.totalCols;

                      return (
                        <div
                          key={ev.id}
                          style={{
                            position: 'absolute',
                            top: `${top}px`,
                            height: `${height}px`,
                            left: `calc(${leftPercent}% + 4px)`,
                            width: `calc(${widthPercent}% - 8px)`,
                            zIndex: 15,
                          }}
                        >
                          <EventChip
                            event={ev}
                            onClick={() => setActiveEventDrawer(ev)}
                            className="w-full h-full"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right-Hand Patient Roster Panel (320px wide) */}
              <div className="w-full lg:w-[320px] shrink-0 bg-gray-50/60 p-5 overflow-y-auto space-y-4 border-t lg:border-t-0 lg:border-l border-[#E5E7EB]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#1E40AF]" />
                    <span>Today's Patient Roster</span>
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#1E40AF]">
                    {
                      filteredEvents.filter(
                        (e) =>
                          e.patientName &&
                          e.date === currentDate.toISOString().split('T')[0]
                      ).length
                    }{' '}
                    Patients
                  </span>
                </div>

                <div className="space-y-2.5">
                  {filteredEvents
                    .filter(
                      (e) =>
                        e.patientName &&
                        e.date === currentDate.toISOString().split('T')[0]
                    )
                    .map((apt) => (
                      <div
                        key={apt.id}
                        onClick={() => setActiveEventDrawer(apt)}
                        className="p-3 bg-white rounded-xl border border-gray-200 shadow-2xs hover:border-[#1E40AF] transition-all cursor-pointer space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                            {apt.startTime}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              apt.status === 'Completed'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-blue-50 text-blue-800 border-blue-200'
                            }`}
                          >
                            {apt.status}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-xs font-black text-gray-900">
                            {apt.patientName}
                          </h4>
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">
                            {apt.title}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[11px]">
                          <span className="text-gray-400 font-mono">
                            {apt.location || 'Suite'}
                          </span>
                          {apt.patientId && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startConsultationForPatient(apt.patientId);
                              }}
                              className="text-[#1E40AF] hover:underline font-bold inline-flex items-center gap-0.5"
                            >
                              <span>Consult</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODALS & DRAWERS                                                          */}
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

      {/* 4. Day Events Modal ("+N more") */}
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
            endTime: '10:00',
          });
          setIsNewEventModalOpen(true);
        }}
      />
    </motion.div>
  );
};
