import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Stethoscope,
  UserCheck,
  CalendarCheck,
  Shield,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Clock,
  Sparkles,
  Activity,
  Receipt,
  Pill,
  RefreshCw,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  ArrowUpRight,
  UserPlus,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { getUserDisplayName, formatRoleLabel } from '../../../utils/format.jsx';

export const AdminDashboardOverview = () => {
  const {
    patients,
    loadingPatients,
    patientsError,
    patientsStatus,
    doctors,
    loadingDoctors,
    doctorsError,
    doctorsStatus,
    pharmacists,
    loadingPharmacists,
    pharmacistsError,
    pharmacistsStatus,
    appointments,
    billingRecords,
    auditLogs,
    setActiveModule,
    setIsPatientModalOpen,
    setIsDoctorModalOpen,
    setIsPharmacistModalOpen,
    setSelectedPatient,
    setSelectedDoctor,
    formatINR,
    refetchAll,
  } = useAdmin();

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = getUserDisplayName(user);
  const displayRole = formatRoleLabel(user?.role || 'admin');

  // Stats calculation
  const totalPatients = patients.length;
  const totalDoctors = doctors.length;
  const totalPharmacists = pharmacists.length;
  const scheduledAppointments = appointments.filter(
    (a) => a.status === 'Scheduled' || a.status === 'In-Consultation'
  ).length;

  const totalBilling = billingRecords.reduce((sum, item) => sum + (item.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* 1. Welcome Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 p-6 text-white shadow-md">
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30 shrink-0">
                <Shield className="w-3 h-3 text-teal-300" />
                Hospital Administration Portal
              </span>
              <span className="text-xs text-slate-400">· Central Operations Console</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white leading-snug">
              Welcome back, {displayName}
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time oversight for patient admissions, attending medical staff, OPD scheduling, clinical services, and administrative governance.
            </p>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsPatientModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-900 bg-teal-400 hover:bg-teal-300 rounded-xl transition-all shadow-sm active:scale-98 shrink-0 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-slate-900" />
              <span>Register Patient</span>
            </button>
            <button
              onClick={() => setIsDoctorModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all shadow-sm active:scale-98 shrink-0 cursor-pointer"
            >
              <Stethoscope className="w-4 h-4 text-teal-400" />
              <span>Register Doctor</span>
            </button>
            <button
              onClick={() => setIsPharmacistModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all shadow-sm active:scale-98 shrink-0 cursor-pointer"
            >
              <Pill className="w-4 h-4 text-teal-400" />
              <span>Register Pharmacist</span>
            </button>
          </div>
        </div>

        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none"></div>
      </div>

      {/* Global API Error Notice if 401 or 403 or network failure */}
      {(patientsStatus === 401 || doctorsStatus === 401) && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-rose-800 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Session expired or unauthorized. Please re-authenticate your admin credentials.</span>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="px-3 py-1 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700 cursor-pointer"
          >
            Re-login
          </button>
        </div>
      )}

      {/* 2. Primary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Patients */}
        <div
          onClick={() => setActiveModule('patients')}
          className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-xs transition-all cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Total Patients</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            {loadingPatients ? (
              <div className="h-7 w-16 bg-slate-100 animate-pulse rounded"></div>
            ) : (
              <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {totalPatients}
              </span>
            )}
            <span className="text-xs text-slate-500">registered</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1 text-xs text-slate-500 min-w-0">
            <span className="text-teal-700 font-medium truncate">● Verified Backend Data</span>
            <span className="text-[11px] font-mono shrink-0">GET /patients</span>
          </div>
        </div>

        {/* Card 2: Total Doctors */}
        <div
          onClick={() => setActiveModule('doctors')}
          className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-sky-300 hover:shadow-xs transition-all cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Attending Doctors</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Stethoscope className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            {loadingDoctors ? (
              <div className="h-7 w-16 bg-slate-100 animate-pulse rounded"></div>
            ) : (
              <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {totalDoctors}
              </span>
            )}
            <span className="text-xs text-slate-500">specialists</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1 text-xs text-slate-500 min-w-0">
            <span className="text-emerald-700 font-medium truncate">● On Roster</span>
            <span className="text-[11px] font-mono shrink-0">GET /doctors</span>
          </div>
        </div>

        {/* Card 3: Total Pharmacists */}
        <div
          onClick={() => setActiveModule('pharmacists')}
          className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-indigo-300 hover:shadow-xs transition-all cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">Clinical Pharmacists</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            {loadingPharmacists ? (
              <div className="h-7 w-16 bg-slate-100 animate-pulse rounded"></div>
            ) : (
              <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {totalPharmacists}
              </span>
            )}
            <span className="text-xs text-slate-500">registered</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1 text-xs text-slate-500 min-w-0">
            <span className="text-indigo-700 font-medium truncate">● Registered</span>
            <span className="text-[11px] font-mono shrink-0">GET /pharmacists</span>
          </div>
        </div>

        {/* Card 4: Appointments Overview */}
        <div
          onClick={() => setActiveModule('appointments')}
          className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-amber-300 hover:shadow-xs transition-all cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">OPD Appointments</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {appointments.length}
            </span>
            <span className="text-xs text-slate-500">appointments</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1 text-xs text-slate-500 min-w-0">
            <span className="text-amber-700 font-medium truncate">{scheduledAppointments} Active Visits</span>
            <span className="text-[11px] font-mono shrink-0">No API yet</span>
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard Layout: Two Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Patient Intake + Recent Doctor Activity */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Recent Patient Activity Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Users className="w-4 h-4 text-teal-700 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
                    Recent Patient Activity
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    Live patient registrations from backend API (GET /admin-profile/patients)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModule('patients')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>View All ({patients.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loadingPatients ? (
              <div className="p-8 text-center text-xs text-slate-400">
                <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-teal-600 border-t-transparent mb-2"></div>
                <div>Loading patient records from server...</div>
              </div>
            ) : patientsError ? (
              <div className="p-6 text-center text-xs text-rose-600 bg-rose-50/50">
                <AlertCircle className="w-5 h-5 mx-auto mb-1 text-rose-500" />
                <div>{patientsError}</div>
                <button
                  onClick={refetchAll}
                  className="mt-2 text-xs font-semibold underline text-rose-700 hover:text-rose-900"
                >
                  Retry request
                </button>
              </div>
            ) : patients.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No patients currently registered in the database.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                      <th className="py-2.5 px-4">Patient / Username</th>
                      <th className="py-2.5 px-3">Contact Details</th>
                      <th className="py-2.5 px-3">Blood Group</th>
                      <th className="py-2.5 px-3">Gender / DOB</th>
                      <th className="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {patients.slice(0, 5).map((p, idx) => {
                      const fullName =
                        p.FirstName || p.LastName
                          ? `${p.FirstName || ''} ${p.LastName || ''}`.trim()
                          : p.name || `Patient #${p.PatientId || idx + 1}`;
                      const patientId = p.PatientId || p.UserId || p.id || `PAT-${idx + 1}`;

                      return (
                        <tr
                          key={p.PatientId || p.UserId || idx}
                          onClick={() => setSelectedPatient(p)}
                          className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{fullName}</div>
                            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                              <span>ID: {patientId}</span>
                              {p.Username && (
                                <>
                                  <span className="mx-1">·</span>
                                  <span className="text-teal-700 font-medium">@{p.Username}</span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-800 font-mono text-[11px] flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{p.Phone || 'N/A'}</span>
                            </div>
                            {p.Email && (
                              <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 truncate max-w-[150px]">
                                <Mail className="w-3 h-3 text-slate-400" />
                                <span>{p.Email}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {p.BloodGroup ? (
                              <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs">
                                {p.BloodGroup}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">Not recorded</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-700 font-medium">{p.Gender || 'Unspecified'}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                              {p.DateOfBirth || 'DOB Not Set'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="text-xs font-semibold text-teal-700 hover:text-teal-900">
                              View Dossier →
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Doctor Activity Panel */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Stethoscope className="w-4 h-4 text-sky-700 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
                    Recent Doctor Activity & Specialists
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    Physician credentials from backend API (GET /admin-profile/doctors)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModule('doctors')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>View Full Roster ({doctors.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loadingDoctors ? (
              <div className="p-8 text-center text-xs text-slate-400">
                <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-teal-600 border-t-transparent mb-2"></div>
                <div>Loading specialist records from server...</div>
              </div>
            ) : doctorsError ? (
              <div className="p-6 text-center text-xs text-rose-600 bg-rose-50/50">
                <AlertCircle className="w-5 h-5 mx-auto mb-1 text-rose-500" />
                <div>{doctorsError}</div>
                <button
                  onClick={refetchAll}
                  className="mt-2 text-xs font-semibold underline text-rose-700 hover:text-rose-900"
                >
                  Retry request
                </button>
              </div>
            ) : doctors.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No physicians currently registered on roster.
              </div>
            ) : (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {doctors.slice(0, 4).map((doc, idx) => {
                  const docName =
                    doc.DoctorName ||
                    doc.doctorName ||
                    doc.name ||
                    (doc.FirstName ? `${doc.FirstName} ${doc.LastName || ''}`.trim() : null) ||
                    `Doctor #${doc.DoctorId || doc.doctorId || doc.id || idx + 1}`;
                  const specialty =
                    doc.Specialization || doc.specialization || doc.specialty || doc.Specialty || 'Not specified';
                  const fee = doc.Fee ?? doc.fee ?? doc.consultationFee ?? 0;
                  const exp =
                    doc.ExperienceYears ??
                    doc.experienceYears ??
                    doc.yearsOfExperience ??
                    doc.experience ??
                    0;

                  return (
                    <div
                      key={doc.DoctorId || idx}
                      onClick={() => setSelectedDoctor(doc)}
                      className="p-3 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-slate-50/60 transition-all cursor-pointer flex items-start gap-3"
                    >
                      <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-xs shrink-0 border border-teal-200">
                        Dr
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 truncate">{docName}</h4>
                          <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100 shrink-0">
                            {formatINR(fee)}
                          </span>
                        </div>
                        <div className="text-[11px] text-teal-700 font-medium truncate mt-0.5">
                          {specialty}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-2">
                          <span className="font-semibold">{exp} yrs exp</span>
                          {doc.WorkingDays && (
                            <>
                              <span>·</span>
                              <span className="truncate">{doc.WorkingDays}</span>
                            </>
                          )}
                        </div>
                        {doc.ShiftTiming && (
                          <div className="text-[10px] text-slate-400 mt-0.5 font-mono truncate">
                            {doc.ShiftTiming}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: System/Operational Status + Quick Actions */}
        <div className="space-y-6">
          {/* System & Operational Status Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Operational Status
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Active System
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-slate-700 font-medium">Patient Controller API</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {patientsStatus === 200 ? 'HTTP 200 OK' : 'Ready'}
                </span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-slate-700 font-medium">Doctor Controller API</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {doctorsStatus === 200 ? 'HTTP 200 OK' : 'Ready'}
                </span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-slate-700 font-medium">Pharmacist Services</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {pharmacistsStatus === 200 ? 'HTTP 200 OK' : pharmacistsStatus ? `HTTP ${pharmacistsStatus}` : 'Ready'}
                </span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-slate-700 font-medium">OPD Consultation Queue</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">{appointments.length} Tokens</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Admin Role: Restricted</span>
              <button
                onClick={refetchAll}
                className="text-teal-700 hover:text-teal-800 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Re-sync APIs</span>
              </button>
            </div>
          </div>

          {/* Quick Actions for Common Admin Workflows */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
              Admin Quick Actions
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => setActiveModule('patients')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50/50 transition-all text-left flex flex-col justify-between cursor-pointer group"
              >
                <Users className="w-4 h-4 text-teal-600 mb-1 group-hover:scale-105 transition-transform" />
                <span className="font-semibold text-slate-800">Patients</span>
                <span className="text-[10px] text-slate-400">View & Search</span>
              </button>

              <button
                onClick={() => setActiveModule('doctors')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 transition-all text-left flex flex-col justify-between cursor-pointer group"
              >
                <Stethoscope className="w-4 h-4 text-sky-600 mb-1 group-hover:scale-105 transition-transform" />
                <span className="font-semibold text-slate-800">Doctors</span>
                <span className="text-[10px] text-slate-400">Roster & Shifts</span>
              </button>

              <button
                onClick={() => setActiveModule('pharmacists')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all text-left flex flex-col justify-between cursor-pointer group"
              >
                <UserCheck className="w-4 h-4 text-indigo-600 mb-1 group-hover:scale-105 transition-transform" />
                <span className="font-semibold text-slate-800">Pharmacists</span>
                <span className="text-[10px] text-slate-400">Staff Registry</span>
              </button>

              <button
                onClick={() => setActiveModule('appointments')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 transition-all text-left flex flex-col justify-between cursor-pointer group"
              >
                <CalendarCheck className="w-4 h-4 text-amber-600 mb-1 group-hover:scale-105 transition-transform" />
                <span className="font-semibold text-slate-800">Appointments</span>
                <span className="text-[10px] text-slate-400">OPD Schedule</span>
              </button>

              <button
                onClick={() => setActiveModule('billing')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all text-left flex flex-col justify-between cursor-pointer group"
              >
                <Receipt className="w-4 h-4 text-emerald-600 mb-1 group-hover:scale-105 transition-transform" />
                <span className="font-semibold text-slate-800">Billing</span>
                <span className="text-[10px] text-slate-400">Invoices & Fees</span>
              </button>

              {/* Pharmacy page is hidden with the Clinical & Diagnostics section
              <button
                onClick={() => setActiveModule('pharmacy')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-purple-400 hover:bg-purple-50/50 transition-all text-left flex flex-col justify-between cursor-pointer group"
              >
                <Pill className="w-4 h-4 text-purple-600 mb-1 group-hover:scale-105 transition-transform" />
                <span className="font-semibold text-slate-800">Pharmacy</span>
                <span className="text-[10px] text-slate-400">Stock Levels</span>
              </button>
              */}
            </div>
          </div>

          {/* Recent Audit Trail snippet */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Admin Audit Trail
                </h3>
              </div>
              <button
                onClick={() => setActiveModule('reports')}
                className="text-[11px] text-teal-700 hover:text-teal-800 font-semibold cursor-pointer"
              >
                Full Trail
              </button>
            </div>

            <div className="space-y-3">
              {auditLogs.length === 0 && (
                <div className="text-[11px] text-slate-400">No admin activity in this session yet.</div>
              )}
              {auditLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="relative pl-3 border-l-2 border-teal-500 text-xs">
                  <div className="text-[10px] text-slate-500 font-mono">{log.timestamp}</div>
                  <div className="font-semibold text-slate-800">{log.action}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{log.details}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardOverview;
