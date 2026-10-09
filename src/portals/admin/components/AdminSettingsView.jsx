import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  User,
  Mail,
  Key,
  Lock,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Server,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel, getUserEmail, getUserInitials } from '../../../utils/format.jsx';

export const AdminSettingsView = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = getUserDisplayName(user);
  const displayRole = formatRoleLabel(user?.role || 'admin');
  const userEmail = getUserEmail(user);
  const initials = getUserInitials(displayName);
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* View Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900">Admin Account & System Settings</h1>
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
            Authenticated Profile
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Review authenticated credentials, active session security, and access permissions.
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-6">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
          Admin Profile Information
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
            {initials}
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">{displayName}</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                {displayRole}
              </span>
              <span className="text-xs text-slate-500 font-mono">@{user?.username || displayName}</span>
            </div>
            {userEmail && <p className="text-xs text-slate-500">{userEmail}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Username</span>
            <div className="font-semibold text-slate-800 font-mono">{user?.username || displayName}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Email Address</span>
            <div className="font-semibold text-slate-800 break-all">
              {userEmail || <span className="text-slate-400 italic font-normal">Not configured</span>}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Assigned Role</span>
            <div className="font-semibold text-slate-800">{user?.roleName || displayRole}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Session Security</span>
            <div className="font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Bearer Token Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Role Security & RBAC Policy Information */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-teal-700" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Role Restrictions & Access Control Policy
          </h3>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          As an authenticated <strong>Hospital Admin</strong>, your account possesses administrative access to operational and clinical modules including Patient Management, Doctor Rostering, Pharmacists Directory, Appointments & OPD, Billing, Pharmacy, and Diagnostics.
        </p>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Role Isolation Enforced</span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-800">
            This account does not have Super Admin privileges (such as system-wide RBAC policy remapping or superadmin console access). Role switching is prohibited, and unauthorized paths are guarded.
          </p>
        </div>
      </div>

      {/* Logout Action */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-900">Terminate Active Session</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Clear your authentication token from this browser and return to login.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-600" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default AdminSettingsView;
