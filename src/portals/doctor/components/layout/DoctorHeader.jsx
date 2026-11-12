import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDoctorStore } from '../../stores/useDoctorStore';
import {
  Menu,
  Search,
  Bell,
  AlertTriangle,
  AlertOctagon,
  Clock,
  Calendar,
  CheckCircle2,
  ChevronDown,
  User,
  Plus,
  Stethoscope,
  Activity,
  LogOut,
} from 'lucide-react';

import { initialDoctors } from '../../../superadmin/data/mockData';
import { formatDoctorDisplayName } from '../../../../utils/format.jsx';

export const DoctorHeader = ({ onMobileMenuToggle }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    activeDoctor,
    doctorStatus,
    setDoctorStatus,
    notifications,
    toggleNotificationDrawer,
    openEmergencyModal,
    activeEmergencyCase,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    startConsultationForPatient,
    appointments,
    logout,
    switchDoctor,
  } = useDoctorStore();

  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const allDoctors = useMemo(() => {
    try {
      const saved = localStorage.getItem('lunar_doctors_v2');
      const docs = saved ? JSON.parse(saved) : initialDoctors;
      return docs.filter((d) => d.isActive !== false);
    } catch {
      return initialDoctors;
    }
  }, [isProfileMenuOpen]);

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

  const handleNavigateTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartNextConsultation = () => {
    const waitingApt = appointments.find((a) => a.status === 'Waiting' || a.status === 'In-Room');
    if (waitingApt) {
      startConsultationForPatient(waitingApt.patientId);
    } else {
      handleNavigateTab('consultation');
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

        <div className="relative w-full max-w-lg hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patients, appointments, or medical records..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50/80 border border-slate-200/80 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Clock & Hospital Date (Clean Monochrome Black Theme) */}
        <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-xs">
          <div className="flex items-center gap-1.5 text-black font-black font-mono">
            <Clock className="w-3.5 h-3.5 text-black" />
            <span className="tracking-tight">{currentTime || '10:30:00 AM'}</span>
          </div>

          <span className="text-slate-300 font-bold">|</span>

          <div className="flex items-center gap-1.5 text-black font-black font-sans">
            <Calendar className="w-3.5 h-3.5 text-black" />
            <span className="tracking-tight">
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
              className={`w-2 h-2 rounded-full ${doctorStatus.includes('Available')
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

        {/* Urgent Emergency Alert Trigger Button */}
        <button
          type="button"
          onClick={() => {
            handleNavigateTab('emergency');
            openEmergencyModal();
          }}
          className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeEmergencyCase?.status === 'Attended'
              ? 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100 hover:border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.18)] ring-1 ring-rose-300/80'
              : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white border-rose-500 shadow-md shadow-rose-900/15'
          }`}
          title="Emergency Cases"
        >
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                activeEmergencyCase?.status === 'Attended' ? 'bg-rose-500' : 'bg-white'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                activeEmergencyCase?.status === 'Attended' ? 'bg-rose-600' : 'bg-white'
              }`}
            />
          </span>

          <AlertOctagon
            className={`w-3.5 h-3.5 ${
              activeEmergencyCase?.status === 'Attended'
                ? 'text-rose-600 animate-pulse'
                : 'text-white animate-pulse'
            }`}
          />
          <span className="hidden sm:inline">
            {activeEmergencyCase?.status === 'Attended' ? 'Emergency Attended' : 'Emergency Alert'}
          </span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
              activeEmergencyCase?.status === 'Attended'
                ? 'bg-rose-200 text-rose-900'
                : 'bg-white/25 text-white'
            }`}
          >
            1
          </span>
        </button>

        {/* Start Next Patient CTA */}
        <button
          onClick={handleStartNextConsultation}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          <Stethoscope className="w-3.5 h-3.5 text-teal-200" />
          <span>Next Patient</span>
        </button>


        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="flex items-center gap-2.5 p-1 pl-1.5 pr-2 rounded-xl hover:bg-slate-100/80 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
          >
            <img
              src={activeDoctor.avatar || '/assets/doctor-profile.png'}
              alt={activeDoctor.name}
              onError={(e) => {
                e.currentTarget.src = '/assets/doctor-profile.png';
              }}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-2xs"
            />
            <div className="hidden lg:block text-left">
              <span className="block text-xs font-bold text-slate-800 leading-tight">
                {activeDoctor.name}
              </span>
              <span className="block text-[10px] text-slate-400 font-medium leading-tight truncate max-w-[140px]">
                {activeDoctor.specialization || activeDoctor.qualificationDegree || 'Cardiology'}
              </span>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200/80 py-2 z-40">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {formatDoctorDisplayName(activeDoctor.name)}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {activeDoctor.registrationNumber
                    ? `Reg: ${activeDoctor.registrationNumber}`
                    : (activeDoctor.username ? `@${activeDoctor.username}` : activeDoctor.email)}
                </p>
              </div>

              <button
                onClick={() => {
                  handleNavigateTab('profile');
                  setIsProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-left cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span>My Profile & Slots</span>
              </button>

              <button
                onClick={() => {
                  handleNavigateTab('schedule');
                  setIsProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-left cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span>Today's Roster</span>
              </button>

              <div className="my-1 border-t border-gray-100" />

              {/* Quick Doctor Workspace Switcher */}
              {/* <div className="px-4 py-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                  Switch Doctor View
                </span>
              </div> */}
              {/* <div className="max-h-36 overflow-y-auto divide-y divide-gray-50">
                {allDoctors.map((doc) => {
                  const isCurrent = String(activeDoctor.id) === String(doc.id);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        switchDoctor(doc.id);
                        setIsProfileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-1.5 text-xs text-left cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-emerald-50 text-emerald-900 font-bold'
                          : 'text-slate-700 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <span className="truncate">{doc.name}</span>
                      <span className="text-[10px] font-mono text-slate-400 ml-2 shrink-0">
                        #{doc.id}
                      </span>
                    </button>
                  );
                })}
              </div> */}

              <div className="my-1 border-t border-gray-100" />

              <button
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  logout();
                  navigate('/login', { replace: true });
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
