import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel, getUserInitials } from '../../../utils/format.jsx';

const StaffDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = getUserDisplayName(user);
  const displayRole = formatRoleLabel(user?.role || 'staff');
  const initials = getUserInitials(displayName);

  return (
    <div className="min-h-screen bg-[#f8fcfb] flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center max-w-lg w-full">
        <span className="bg-teal-50 text-teal-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          {displayRole} Portal
        </span>
        <h1 className="text-3xl font-black text-gray-900 mt-4 mb-2">This is {displayRole} Portal</h1>
        <p className="text-gray-500 mb-6 text-sm">Manage ward bed occupancy, patient vital recordings, and nurse shift handovers securely.</p>

        {/* Authenticated User Session Info */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-left">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-600/10 text-teal-700 flex items-center justify-center font-bold text-sm border border-teal-600/20 shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{displayName}</div>
              <div className="text-xs text-teal-700 font-semibold truncate">{displayRole}</div>
              {user?.email && <div className="text-[11px] text-slate-400 truncate">{user.email}</div>}
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            Active Session
          </span>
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

      <StaffProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <StaffHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <StaffAlertsModal open={alertsOpen} onClose={() => setAlertsOpen(false)} alerts={alerts} onDismiss={dismissAlert} />

      <PatientFormModal
        open={qaPatientOpen}
        onClose={() => setQaPatientOpen(false)}
        onSubmit={(patient) => {
          setPatients((prev) => [patient, ...prev]);
          addActivity(`Patient ${patient.name} registered under ${patient.department}.`, 'registration');
          setQaPatientOpen(false);
        }}
      />
      <AppointmentFormModal
        open={qaAppointmentOpen}
        onClose={() => setQaAppointmentOpen(false)}
        patients={patients}
        onSubmit={(appointment) => {
          setAppointments((prev) => [appointment, ...prev]);
          addActivity(`New appointment created for ${appointment.patient} at ${appointment.time}.`, 'checkin');
          setQaAppointmentOpen(false);
        }}
      />
      <TaskFormModal
        open={qaTaskOpen}
        onClose={() => setQaTaskOpen(false)}
        onSubmit={(task) => {
          setTasks((prev) => [task, ...prev]);
          addActivity(`Task "${task.title}" created for ${task.department}.`, 'task');
          setQaTaskOpen(false);
        }}
      />
      <AdmissionFormModal
        open={qaAdmissionOpen}
        onClose={() => setQaAdmissionOpen(false)}
        patients={patients}
        onSubmit={(admission) => {
          setAdmissions((prev) => [admission, ...prev]);
          addActivity(`Admission created for ${admission.patient} — ${admission.room}.`, 'admission');
          setQaAdmissionOpen(false);
        }}
      />
    </div>
  );
};

export default StaffDashboard;
