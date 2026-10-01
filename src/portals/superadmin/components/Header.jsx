import React, { useState } from 'react';
import {
  Search,
  Bell,
  UserPlus,
  Stethoscope,
  ShieldCheck,
  ChevronDown,
  Building2,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

export const Header = () => {
  const {
    activePortal,
    setActivePortal,
    searchQuery,
    setSearchQuery,
    setIsPatientModalOpen,
    setIsDoctorModalOpen,
    auditLogs
  } = useHMS();

  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const portals = [
    { id: 'superadmin', label: 'Super Admin', roleDesc: 'Complete Governance & Master Access', badge: 'Active' },
    { id: 'admin', label: 'Hospital Admin', roleDesc: 'Operations & Department Admin', badge: 'Admin' },
    { id: 'doctor', label: 'Doctor / Physician', roleDesc: 'OPD Consultations & Clinical Orders', badge: 'Clinical' },
    { id: 'patient', label: 'Patient Portal', roleDesc: 'Self-Service & Lab Records', badge: 'Patient' },
    { id: 'pharmacist', label: 'Pharmacist', roleDesc: 'Drug Dispensing & Stock Ledger', badge: 'Pharmacy' },
    { id: 'staff', label: 'Nursing Staff', roleDesc: 'Vitals & Bed Status Handoff', badge: 'Ward' },
  ];

  const currentPortalConfig = portals.find((p) => p.id === activePortal) || portals[0];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
      {/* Left: Facility context & Global Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100/80 px-2.5 py-1.5 rounded-md border border-slate-200">
          <Building2 className="w-3.5 h-3.5 text-teal-700" />
          <span className="font-semibold text-slate-800">Lunar Hospitals</span>
          <span className="text-slate-300">|</span>
          <span className="text-emerald-700 flex items-center gap-1 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Live 24/7 Operations
          </span>
        </div>

        {/* Global Instant Search */}
        <div className="relative w-full max-w-md">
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
      </div>

      {/* Right: Quick Action Buttons & Role Switcher */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setIsPatientModalOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 hover:border-teal-300 transition-colors shadow-xs"
          title="Open Patient Registration Form"
        >
          <UserPlus className="w-3.5 h-3.5 text-teal-700" />
          <span className="hidden sm:inline">Register Patient</span>
        </button>

        <button
          onClick={() => setIsDoctorModalOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 hover:text-slate-900 transition-colors shadow-xs"
          title="Open Doctor Registration Form"
        >
          <Stethoscope className="w-3.5 h-3.5 text-slate-700" />
          <span className="hidden sm:inline">Register Doctor</span>
        </button>

        <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

        {/* Activity & System Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Hospital Activity Log"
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

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2.5 pl-2.5 pr-2 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
          >
            <div className="w-6 h-6 rounded-md bg-teal-600 flex items-center justify-center font-bold text-xs text-white">
              LH
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-semibold leading-tight flex items-center gap-1">
                {currentPortalConfig.label}
                <ShieldCheck className="w-3 h-3 text-teal-400" />
              </div>
              <div className="text-[10px] text-slate-300 leading-tight">Role Switcher</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50">
              <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-100 mb-1">
                Switch Portal Perspective
              </div>
              <div className="space-y-1">
                {portals.map((p) => {
                  const isActive = activePortal === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        setActivePortal(p.id);
                        setShowRoleDropdown(false);
                      }}
                      className={`w-full flex items-start gap-2.5 p-2 rounded-lg text-left transition-colors ${
                        isActive ? 'bg-teal-50 text-teal-900 font-medium border border-teal-100' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="text-xs flex items-center justify-between">
                          <span className="font-semibold">{p.label}</span>
                          {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{p.roleDesc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 pt-2 border-t border-slate-100 px-2 text-[10px] text-slate-500">
                You are currently signed in as Super Administrator with root permissions at Lunar Hospitals.
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
