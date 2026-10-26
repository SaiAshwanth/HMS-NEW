import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  UserPlus,
  Stethoscope,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Pill,
  LogOut,
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel, getUserInitials } from '../../../utils/format.jsx';

export const Header = () => {
  const {
    activeModule,
    searchQuery,
    setSearchQuery,
    setIsPatientModalOpen,
    setIsDoctorModalOpen,
    setIsPharmacistModalOpen,
    auditLogs
  } = useHMS();

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef(null);

  // Close notification popup on outside click (mouse or touch)
  useEffect(() => {
    if (!showNotifications) return;

    const handleOutsideClick = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showNotifications]);

  // Close popup when switching portal sections or navigating
  useEffect(() => {
    setShowNotifications(false);
  }, [activeModule, location.pathname]);

  const displayName = getUserDisplayName(user);
  const displayRole = formatRoleLabel(user?.role);
  const initials = getUserInitials(displayName);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-6 border-b border-slate-200 bg-white px-4 md:px-6">
      {/* Global Instant Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search patients, MRN, doctors, Indian phone (+91), or beds..."
          className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
          >
            Clear
          </button>
        )}
      </div>

      {/* Right: Quick Action Buttons & Role Switcher */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPatientModalOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 hover:border-teal-300 focus:outline-none transition-colors"
            title="Open Patient Registration Form"
          >
            <UserPlus className="w-3.5 h-3.5 text-teal-700" />
            <span className="hidden sm:inline">Register Patient</span>
          </button>

          <button
            onClick={() => setIsDoctorModalOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 hover:text-slate-900 focus:outline-none transition-colors"
            title="Open Doctor Registration Form"
          >
            <Stethoscope className="w-3.5 h-3.5 text-slate-700" />
            <span className="hidden sm:inline">Register Doctor</span>
          </button>

          <button
            onClick={() => setIsPharmacistModalOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 hover:text-slate-900 focus:outline-none transition-colors"
            title="Open Pharmacist Registration Form"
          >
            <Pill className="w-3.5 h-3.5 text-slate-700" />
            <span className="hidden sm:inline">Register Pharmacist</span>
          </button>
        </div>

        <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

        {/* Activity & System Notifications */}
        <div ref={notificationRef} className="relative">
          <button
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Hospital Activity Log"
            aria-expanded={showNotifications}
            aria-label="Hospital Activity Log"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span className="text-xs font-semibold text-slate-900">Lunar Hospitals Audit Stream</span>
                </div>
                <span className="text-[11px] text-slate-500">{auditLogs.length} events logged</span>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-medium text-slate-800">
                      <span>{log.action}</span>
                      <span className="text-[10px] text-slate-600 font-mono">{log.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{log.details}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top Header Logged-in User Profile Section (Role switcher removed) */}
        <div className="relative">
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="flex items-center gap-2.5 pl-2.5 pr-2 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
            aria-label="User Profile Menu"
          >
            <div className="w-6 h-6 rounded-md bg-teal-600 flex items-center justify-center font-bold text-xs text-white">
              {initials}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-semibold leading-tight flex items-center gap-1">
                {displayName}
                <ShieldCheck className="w-3 h-3 text-teal-400" />
              </div>
              <div className="text-[10px] text-slate-300 leading-tight">{displayRole}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
          </button>

          {showProfileDropdown && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center font-bold text-sm text-white shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{displayName}</div>
                  <div className="text-[11px] text-teal-700 font-semibold truncate">{displayRole}</div>
                  {user?.email && (
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</div>
                  )}
                </div>
              </div>

              <div className="py-2.5 text-[11px] text-slate-500 leading-relaxed border-b border-slate-100">
                Logged in with authenticated <span className="font-semibold text-slate-700">{displayRole}</span> permissions at Lunar Hospitals.
              </div>

              <div className="pt-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors text-xs font-semibold cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <LogOut className="w-3.5 h-3.5 text-rose-600" />
                    <span>Logout</span>
                  </div>
                  <span className="text-[10px] text-rose-400 font-normal">End Session</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Visible Logout Option in Portal Header */}
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 hover:border-rose-300 transition-colors shadow-xs cursor-pointer"
          title="Logout from Portal"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-600" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
