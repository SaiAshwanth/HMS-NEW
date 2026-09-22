import React from 'react';
import { useDoctorStore } from '../../stores/useDoctorStore';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Stethoscope,
  FileText,
  TestTube2,
  Image as ImageIcon,
  CalendarClock,
  Bell,
  MessageSquare,
  User,
  Settings,
  LogOut,
  ChevronRight,
  Heart,
  Activity,
} from 'lucide-react';

export const DoctorSidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const {
    activeTab,
    setActiveTab,
    activeDoctor,
    notifications,
    logout,
  } = useDoctorStore();

  const unreadAlerts = notifications.filter((n) => !n.read).length || 3;

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'schedule',
      label: 'Appointments',
      icon: CalendarDays,
      badge: null,
    },
    {
      id: 'emr',
      label: 'Patients',
      icon: Users,
      hasChevron: true,
      badge: null,
    },
    {
      id: 'consultation',
      label: 'Consultation',
      icon: Stethoscope,
      hasChevron: true,
      badge: null,
    },
    {
      id: 'prescriptions',
      label: 'Prescriptions',
      icon: FileText,
      badge: null,
    },
    {
      id: 'lab_reports',
      label: 'Lab Reports',
      icon: TestTube2,
      badge: null,
      mappedTab: 'emr',
    },
    {
      id: 'radiology',
      label: 'Radiology',
      icon: ImageIcon,
      badge: null,
      mappedTab: 'emr',
    },
    {
      id: 'schedule_cal',
      label: 'Schedule',
      icon: CalendarClock,
      badge: null,
      mappedTab: 'schedule',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: 3,
      badgeColor: 'bg-rose-500 text-white font-bold',
      isAction: 'notification_drawer',
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: 2,
      badgeColor: 'bg-rose-500 text-white font-bold',
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      badge: null,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      badge: null,
      mappedTab: 'profile',
    },
  ];

  const handleNavClick = (item) => {
    if (item.isAction === 'notification_drawer') {
      useDoctorStore.getState().toggleNotificationDrawer();
      if (setIsMobileOpen) setIsMobileOpen(false);
      return;
    }
    const targetTab = item.mappedTab || item.id;
    setActiveTab(targetTab);
    if (setIsMobileOpen) setIsMobileOpen(false);
  };

  return (
    <aside className="h-full flex flex-col justify-between bg-gradient-to-b from-[#091530] via-[#081229] to-[#040A18] text-white select-none overflow-y-auto border-r border-[#132247]/50">
      {/* Top Header & Navigation */}
      <div>
        {/* Brand Logo Header */}
        <div className="p-5 pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00D2FF] to-[#0072FF] p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <div className="w-full h-full bg-[#081736] rounded-[14px] flex items-center justify-center">
                <Activity className="w-5 h-5 text-[#38BDF8]" />
              </div>
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                MediCare <span className="text-[#38BDF8] font-bold">HMS</span>
              </h1>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#112349]/90 border border-[#1E3A70] text-[9px] font-bold text-[#38BDF8] mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                <span>Hospital Core v4.8 • Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Mini Profile Card */}
        <div
          onClick={() => setActiveTab('profile')}
          className="mx-3.5 my-3.5 p-3 rounded-2xl bg-[#0D1C3D]/80 hover:bg-[#122550] border border-[#1E3668]/60 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={activeDoctor.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80'}
                alt={activeDoctor.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-white/20 shadow-xs"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#10B981] border-2 border-[#091530]" />
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-xs text-white truncate group-hover:text-[#38BDF8] transition-colors">
                {activeDoctor.name || 'Dr. Priya Sharma'}
              </h4>
              <p className="text-[10px] text-gray-400 truncate">
                {activeDoctor.department?.includes('General') ? 'General Physician' : activeDoctor.department || 'General Physician'}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className="text-[9px] font-semibold text-[#10B981]">Online</span>
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors shrink-0" />
        </div>

        {/* Navigation Items */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const targetTab = item.mappedTab || item.id;
            const isActive =
              item.id === 'dashboard'
                ? activeTab === 'dashboard'
                : activeTab === targetTab;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1A68FF] to-[#2563EB] text-white font-bold shadow-lg shadow-blue-600/30'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-white' : 'text-gray-400'
                    }`}
                  />
                  <span className="tracking-wide">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        item.badgeColor || 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.hasChevron && !isActive && (
                    <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                  )}
                </div>
              </button>
            );
          })}

          {/* Logout Button */}
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors mt-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-gray-400 hover:text-rose-400" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      {/* Bottom Heartbeat Graphic & Brand Slogan */}
      <div className="p-4 pt-3 mt-4 relative overflow-hidden border-t border-white/5">
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-[#0F2850] border border-[#1E4280] flex items-center justify-center text-[#38BDF8] shrink-0 shadow-xs shadow-cyan-500/10">
            <Heart className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div>
            <p className="text-xs font-bold text-white leading-tight">
              Better Care
            </p>
            <p className="text-[11px] font-medium text-[#38BDF8] leading-tight">
              Healthier Tomorrow
            </p>
          </div>
        </div>

        {/* Ambient ECG Heartbeat Wave SVG */}
        <div className="absolute -bottom-1 left-0 right-0 h-10 opacity-30 pointer-events-none overflow-hidden">
          <svg
            viewBox="0 0 300 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full text-[#38BDF8]"
          >
            <path
              d="M0 30 L60 30 L70 20 L80 45 L90 5 L100 50 L110 30 L160 30 L170 25 L180 35 L190 30 L300 30"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </aside>
  );
};
