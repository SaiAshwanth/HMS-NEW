import React from 'react';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Shield,
  BedDouble,
  CalendarCheck,
  Pill,
  History,
  Activity,
  Layers,
  Hospital,
  ChevronRight,
  UserCheck,
  RotateCcw
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

export const Sidebar = () => {
  const {
    activeModule,
    setActiveModule,
    activePortal,
    setActivePortal,
    patients,
    doctors,
    wardBeds,
    appointments,
    resetToDefaultData
  } = useHMS();

  const occupiedBedsCount = wardBeds.filter((b) => b.status === 'Occupied').length;
  const scheduledAptsCount = appointments.filter((a) => a.status === 'Scheduled' || a.status === 'In-Consultation').length;

  const mainNavItems = [
    { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patient Management', icon: Users, badge: patients.length },
    { id: 'doctors', label: 'Doctor Management', icon: Stethoscope, badge: doctors.length },
    { id: 'roles', label: 'Roles & Department Mapping', icon: Shield },
    { id: 'beds', label: 'Bed & Ward Occupancy', icon: BedDouble, badge: `${occupiedBedsCount}/${wardBeds.length}` },
    { id: 'appointments', label: 'OPD & Appointments', icon: CalendarCheck, badge: scheduledAptsCount },
    { id: 'pharmacy', label: 'Pharmacy & Supplies', icon: Pill },
    { id: 'audit', label: 'Audit & Activity Logs', icon: History },
  ];

  const portalShortcuts = [
    { id: 'superadmin', label: 'Super Admin Portal', desc: 'Full System Control' },
    { id: 'admin', label: 'Hospital Admin', desc: 'Ops & Department View' },
    { id: 'doctor', label: 'Doctor Portal', desc: 'OPD & EMR Consult' },
    { id: 'patient', label: 'Patient Portal', desc: 'My Care & Appointments' },
    { id: 'pharmacist', label: 'Pharmacist Portal', desc: 'Dispensing & Stock' },
    { id: 'staff', label: 'Staff / Nurse Portal', desc: 'Bed Handoff & Vitals' },
  ];

  return (
    <aside className="w-64 xl:w-72 bg-slate-900 text-slate-200 flex flex-col h-screen shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800 bg-slate-950/60">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-900/30">
          <Hospital className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-sm tracking-tight text-white">Lunar Hospitals</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
              HMS
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium truncate">Super Admin Portal</span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Core Modules
          </div>
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id && activePortal === 'superadmin';
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePortal('superadmin');
                    setActiveModule(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Role-Based Portal Navigation */}
        <div>
          <div className="flex items-center justify-between px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Role Portals</span>
            <Layers className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="space-y-1">
            {portalShortcuts.map((portal) => {
              const isActive = activePortal === portal.id;
              return (
                <button
                  key={portal.id}
                  onClick={() => setActivePortal(portal.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left transition-colors text-xs ${
                    isActive
                      ? 'bg-slate-800 text-teal-300 border-l-2 border-teal-400 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="truncate">
                    <div>{portal.label}</div>
                    <div className="text-[10px] text-slate-400 font-normal truncate">{portal.desc}</div>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Hospital Overview Card */}
        <div className="mx-1 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white flex items-center gap-1.5 text-[11px]">
              <Activity className="w-3.5 h-3.5 text-teal-400" />
              Lunar Inpatient Health
            </span>
            <span className="text-[10px] text-teal-300 font-mono">
              {Math.round((occupiedBedsCount / wardBeds.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-teal-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(occupiedBedsCount / wardBeds.length) * 100}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{occupiedBedsCount} Occupied</span>
            <span>{wardBeds.length - occupiedBedsCount} Free Beds</span>
          </div>
        </div>
      </div>

      {/* Super Admin Session Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40 space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold text-xs border border-teal-500/30">
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white leading-tight">Chief Super Admin</div>
              <div className="text-[10px] text-teal-400 font-medium">Lunar Hospitals Root</div>
            </div>
          </div>
          <button
            onClick={resetToDefaultData}
            title="Reset hospital demo data to original state"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
