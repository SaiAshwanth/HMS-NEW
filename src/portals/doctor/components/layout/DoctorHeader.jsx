import React, { useState, useEffect } from 'react';
import { useDoctorStore } from '../../stores/useDoctorStore';
import {
  Menu,
  Search,
  Bell,
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  ChevronDown,
  User,
  Plus,
  Stethoscope,
  Activity,
} from 'lucide-react';

export const DoctorHeader = ({ onMobileMenuToggle }) => {
  const {
    activeDoctor,
    doctorStatus,
    setDoctorStatus,
    notifications,
    toggleNotificationDrawer,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    startConsultationForPatient,
    appointments,
    logout,
  } = useDoctorStore();

  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      // Automatically updates dynamically day by day
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      );
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const criticalCount = notifications.filter((n) => !n.read && n.priority === 'critical').length;

  const statusOptions = [
    { label: 'Available (OPD)', color: 'bg-emerald-500', text: 'text-emerald-700' },
    { label: 'In Consultation', color: 'bg-amber-500', text: 'text-amber-700' },
    { label: 'On Inpatient Rounds', color: 'bg-sky-500', text: 'text-sky-700' },
    { label: 'In OT / Emergency', color: 'bg-rose-500', text: 'text-rose-700' },
  ];

  const handleStartNextConsultation = () => {
    const waitingApt = appointments.find((a) => a.status === 'Waiting' || a.status === 'In-Room');
    if (waitingApt) {
      startConsultationForPatient(waitingApt.patientId);
    } else {
      setActiveTab('consultation');
    }
  };

  return (
    <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      {/* Left: Mobile Toggle & Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient by UHID, Name, or Phone (e.g. LH-2026)..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50/80 border border-slate-200/80 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700 focus:bg-white transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Clock & Hospital Date (Dynamic Day-by-Day with Bright Glowing Clinical Look) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/15 to-cyan-500/10 border-2 border-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.18)] backdrop-blur-sm transition-all hover:border-emerald-500">
          <div className="flex items-center gap-1.5 text-xs font-mono font-black text-slate-900">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <Clock className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span className="tracking-tight">{currentTime || '10:30:00 AM'}</span>
          </div>

          <span className="text-emerald-400/80 font-black">|</span>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-xl bg-white/95 border border-emerald-300/80 shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-xs font-black text-emerald-950 font-sans tracking-tight">
              {currentDate || 'Today'}
            </span>
          </div>
        </div>

        {/* Doctor Status Selector */}
        <div className="relative">
          <button
            onClick={() => setIsStatusMenuOpen(!isStatusMenuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors shadow-2xs cursor-pointer"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                doctorStatus.includes('Available')
                  ? 'bg-emerald-500'
                  : doctorStatus.includes('Consultation')
                  ? 'bg-amber-500'
                  : doctorStatus.includes('OT')
                  ? 'bg-rose-500'
                  : 'bg-sky-500'
              }`}
            />
            <span className="hidden md:inline">{doctorStatus}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isStatusMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200/80 py-1.5 z-40">
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Change Clinical Duty Status
              </div>
              {statusOptions.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setDoctorStatus(opt.label);
                    setIsStatusMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-teal-50/60 hover:text-teal-900 transition-colors text-left"
                >
                  <span className={`w-2 h-2 rounded-full ${opt.color}`} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Start Next Patient CTA */}
        <button
          onClick={handleStartNextConsultation}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0D2E24] to-[#154638] hover:from-[#123e31] hover:to-[#1a5544] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          <Stethoscope className="w-3.5 h-3.5 text-[#A7F3D0]" />
          <span>Next Patient</span>
        </button>

        {/* Emergency Alert Indicator & Notification Bell */}
        <button
          onClick={toggleNotificationDrawer}
          className={`relative p-2 rounded-xl border transition-all cursor-pointer ${
            criticalCount > 0
              ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 animate-pulse'
              : 'border-slate-200/80 bg-white hover:bg-slate-50 text-slate-600 shadow-2xs'
          }`}
          title="Clinical Notifications & Emergency Alerts"
        >
          {criticalCount > 0 ? (
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          ) : (
            <Bell className="w-4 h-4" />
          )}

          {unreadCount > 0 && (
            <span
              className={`absolute -top-1 -right-1 text-[10px] font-black px-1.5 py-0.2 rounded-full text-white ${
                criticalCount > 0 ? 'bg-rose-600' : 'bg-teal-700'
              }`}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl hover:bg-slate-100/80 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
          >
            <img
              src={activeDoctor.avatar}
              alt={activeDoctor.name}
              className="w-7 h-7 rounded-lg object-cover border border-slate-200 shadow-2xs"
            />
            <span className="hidden lg:inline text-xs font-bold text-slate-800">
              {activeDoctor.name.split(' ')[1]}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200/80 py-2 z-40">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {activeDoctor.name}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {activeDoctor.registrationNumber}
                </p>
              </div>

              <button
                onClick={() => {
                  setActiveTab('profile');
                  setIsProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span>My Profile & Slots</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('schedule');
                  setIsProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span>Today's Roster</span>
              </button>

              <div className="my-1 border-t border-gray-100" />

              <button
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors text-left"
              >
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
