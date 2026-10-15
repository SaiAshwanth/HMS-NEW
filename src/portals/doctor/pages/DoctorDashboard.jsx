import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Calendar } from 'lucide-react';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel, getUserInitials, getUserEmail } from '../../../utils/format.jsx';
import { DoctorAvailabilityModal } from '../../../components/doctors/DoctorAvailabilityModal';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = getUserDisplayName(user);
  const displayRole = formatRoleLabel(user?.role || 'doctor');
  const initials = getUserInitials(displayName);

  return (
    <div className="min-h-screen bg-[#f8fcfb] flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center max-w-lg w-full">
        <span className="bg-teal-50 text-teal-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          {displayRole} Portal
        </span>
        <h1 className="text-3xl font-black text-gray-900 mt-4 mb-2">This is {displayRole} Portal</h1>
        <p className="text-gray-500 mb-6 text-sm">Manage your patient appointments, clinical consultations, and medical orders securely.</p>

        {/* Authenticated User Session Info */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-left">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-600/10 text-teal-700 flex items-center justify-center font-bold text-sm border border-teal-600/20 shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{displayName}</div>
              <div className="text-xs text-teal-700 font-semibold truncate flex items-center gap-1.5">
                <span>{displayRole}</span>
                {user?.DoctorId || user?.doctorId ? (
                  <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded">
                    Doc #{user.DoctorId || user.doctorId}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-slate-500 bg-slate-200 px-1.5 py-0.2 rounded">
                    User #{user?.UserId || user?.userId || '29'}
                  </span>
                )}
              </div>
              {getUserEmail(user) && <div className="text-[11px] text-slate-400 truncate">{getUserEmail(user)}</div>}
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            Active Session
          </span>
        </div>

        {/* Informational Banner if Doctor Profile Not Initialized */}
        {!(user?.DoctorId || user?.doctorId) && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs space-y-1">
            <div className="font-bold text-amber-900 flex items-center gap-1.5">
              <span>⚠️ Clinical Profile Pending Super Admin Setup</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Your account is registered as User #{user?.UserId || user?.userId || '29'}, but your clinical Doctor Profile has not been created in the hospital database yet. Availability scheduling and OPD consultations will be activated once Super Admin initializes your Doctor ID.
            </p>
          </div>
        )}

        {/* View Schedule Button */}
        <div className="mb-6">
          <button
            onClick={() => setIsAvailabilityOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold rounded-2xl text-xs uppercase tracking-wide transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-teal-600" />
            <span>
              {user?.DoctorId || user?.doctorId
                ? 'View Doctor Availability Schedule'
                : 'Check Doctor Availability Status'}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Link to="/" className="inline-block bg-teal-700 hover:bg-teal-800 text-white font-bold py-2.5 px-6 rounded-full text-xs uppercase tracking-wide transition-colors">
            Back to Home
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold py-2.5 px-6 rounded-full text-xs uppercase tracking-wide transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-600" />
            Logout
          </button>
        </div>
      </div>

      <DoctorAvailabilityModal
        isOpen={isAvailabilityOpen}
        onClose={() => setIsAvailabilityOpen(false)}
        doctor={user}
      />
    </div>
  );
};

export default DoctorDashboard;