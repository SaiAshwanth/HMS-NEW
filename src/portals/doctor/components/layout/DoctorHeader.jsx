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
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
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
    <header className="h-20 bg-white/90 backdrop-blur-md border-b border-[#E5EDF6] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30 select-none">
      {/* Left: Mobile Toggle & Global Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-lg hidden sm:block">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patients, appointments, or ID..."
            className="w-full pl-10 pr-20 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]/30 focus:border-[#1E6BFF] focus:bg-white transition-all shadow-xs"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
            <kbd className="text-[10px] font-bold text-gray-400 bg-white border border-gray-200 px-1.5 py-0.5 rounded-md font-mono shadow-2xs">
              Ctrl + K
            </kbd>
          </div>
        </div>
      </div>

      {/* Right Controls: Notifications, Messages, and Doctor Profile Pill */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Notification Bell with red count 3 */}
        <button
          onClick={toggleNotificationDrawer}
          className="relative p-2.5 rounded-full bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-gray-600 hover:text-[#0F172A] transition-all cursor-pointer shadow-xs"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
            3
          </span>
        </button>

        {/* Messages Icon with red count 2 */}
        <button
          onClick={toggleNotificationDrawer}
          className="relative p-2.5 rounded-full bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-gray-600 hover:text-[#0F172A] transition-all cursor-pointer shadow-xs"
          title="Messages"
        >
          <svg
            className="w-4 h-4 text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
            2
          </span>
        </button>

        {/* Doctor Profile Pill */}
        <div className="relative">
          <button
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="flex items-center gap-2.5 py-1 px-1.5 sm:px-2 rounded-full hover:bg-gray-100/80 transition-colors cursor-pointer"
          >
            <div className="relative">
              <img
                src={activeDoctor.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80'}
                alt={activeDoctor.name}
                className="w-9 h-9 rounded-full object-cover border border-gray-200 shadow-xs"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#10B981] border-2 border-white" />
            </div>
            <div className="hidden md:block text-left pr-1">
              <span className="block text-xs font-bold text-[#0F172A] leading-tight">
                {activeDoctor.name || 'Dr. Priya Sharma'}
              </span>
              <span className="text-[10px] font-semibold text-[#10B981] leading-tight flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                Online
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-40">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {activeDoctor.name || 'Dr. Priya Sharma'}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {activeDoctor.department || 'General Physician'}
                </p>
              </div>

              <button
                onClick={() => {
                  setActiveTab('profile');
                  setIsProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-left cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span>My Profile & Slots</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('schedule');
                  setIsProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-left cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span>Today's Appointments</span>
              </button>

              <div className="my-1 border-t border-gray-100" />

              <button
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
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
