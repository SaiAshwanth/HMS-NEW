import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { DoctorLayout } from '../components/layout/DoctorLayout';
import { DoctorLogin } from './DoctorLogin';
import { SchedulePage } from './SchedulePage';
import { ConsultationPage } from './ConsultationPage';
import { PrescriptionsPage } from './PrescriptionsPage';
import { AdmittedPatientsPage } from './AdmittedPatientsPage';
import { MedicalRecordsPage } from './MedicalRecordsPage';
import { ReportsPage } from './ReportsPage';
import { ProfilePage } from './ProfilePage';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  CalendarDays,
  Clock,
  BedDouble,
  AlertTriangle,
  Stethoscope,
  Pill,
  FileText,
  Activity,
  ArrowRight,
  TrendingUp,
  HeartPulse,
  User,
  CheckCircle2,
  Calendar,
  Sparkles,
  ChevronRight,
  Zap,
} from 'lucide-react';

export const DoctorDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    isAuthenticated,
    activeDoctor,
    activeTab,
    setActiveTab,
    appointments,
    admittedPatients,
    notifications,
    clinicalStats,
    startConsultationForPatient,
  } = useDoctorStore();

  // Sync tab with URL search parameter (?tab=...)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams, activeTab, setActiveTab]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  // If unauthenticated, show Doctor Login
  if (!isAuthenticated) {
    return <DoctorLogin />;
  }

  // Dashboard Overview Sub-Component
  const renderDashboardOverview = () => {
    const todayAppointments = appointments.filter(
      (a) => a.appointmentDate === '2026-09-22'
    );
    const waitingOrInRoom = todayAppointments.filter(
      (a) => a.status === 'Waiting' || a.status === 'In-Room'
    );
    const completedCount = todayAppointments.filter(
      (a) => a.status === 'Completed'
    ).length;
    const criticalAlerts = notifications.filter(
      (n) => !n.read && n.priority === 'critical'
    );

    // Active in-room patient or next waiting
    const currentPatient =
      todayAppointments.find((a) => a.status === 'In-Room') ||
      todayAppointments.find((a) => a.status === 'Waiting') ||
      todayAppointments[0];

    return (
      <div className="space-y-6">
        {/* Welcome Doctor Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#0D2E24] via-[#123e31] to-[#0A241C] text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#0D2E24]/10 border border-teal-900/30">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-8">
            <Activity className="w-72 h-72 text-teal-300" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#A7F3D0] text-xs font-bold uppercase tracking-widest backdrop-blur-xs border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Cardiology Clinic • Suite 302</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Good day, {activeDoctor.name}
              </h1>

              <p className="text-xs text-teal-100 max-w-xl leading-relaxed">
                You have <span className="font-bold text-white">{waitingOrInRoom.length} patients</span> currently waiting in OPD queue and <span className="font-bold text-white">{admittedPatients.length} admitted inpatients</span> under your direct clinical care today.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => currentPatient && startConsultationForPatient(currentPatient.patientId)}
                className="px-5 py-3 bg-[#A7F3D0] hover:bg-emerald-300 text-[#0D2E24] font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all flex items-center gap-2"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Launch Consultation</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Primary KPI Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Today's Appointments"
            value={`${todayAppointments.length}`}
            badgeText={`${completedCount} Done`}
            badgeType="teal"
            icon={CalendarDays}
            subtitle={`${waitingOrInRoom.length} remaining in today's clinic`}
            onClick={() => handleTabChange('schedule')}
          />

          <StatCard
            title="Admitted Patients (IPD)"
            value={`${admittedPatients.length}`}
            badgeText="2 ICU / 2 Ward"
            badgeType="indigo"
            icon={BedDouble}
            subtitle="Cardiac ICU, CCU & Step-down beds"
            onClick={() => handleTabChange('ipd')}
          />

          <StatCard
            title="Emergency Alerts"
            value={`${criticalAlerts.length}`}
            badgeText={criticalAlerts.length > 0 ? 'Code Blue / STEMI' : 'All Clear'}
            badgeType={criticalAlerts.length > 0 ? 'rose' : 'teal'}
            icon={AlertTriangle}
            subtitle="Casualty trauma & critical lab notifications"
            onClick={() => handleTabChange('consultation')}
          />

          <StatCard
            title="Clinical Volume"
            value={`${clinicalStats.monthlyConsultations}`}
            badgeText="+14% this month"
            badgeType="amber"
            icon={TrendingUp}
            subtitle="98.4% patient satisfaction rating"
            onClick={() => handleTabChange('reports')}
          />
        </div>

        {/* Quick Action Shortcuts Bar */}
        <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2">
            Quick Actions:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleTabChange('schedule')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-teal-50 hover:text-teal-800 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5"
            >
              <CalendarDays className="w-3.5 h-3.5 text-teal-700" />
              <span>View Roster</span>
            </button>
            <button
              onClick={() => handleTabChange('prescriptions')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-teal-50 hover:text-teal-800 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5"
            >
              <Pill className="w-3.5 h-3.5 text-teal-700" />
              <span>Write Prescription</span>
            </button>
            <button
              onClick={() => handleTabChange('ipd')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-teal-50 hover:text-teal-800 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5"
            >
              <BedDouble className="w-3.5 h-3.5 text-teal-700" />
              <span>Ward Round Notes</span>
            </button>
            <button
              onClick={() => handleTabChange('emr')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-teal-50 hover:text-teal-800 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-teal-700" />
              <span>Search Patient EMR</span>
            </button>
            <button
              onClick={() => handleTabChange('profile')}
              className="px-3 py-1.5 bg-gray-50 hover:bg-teal-50 hover:text-teal-800 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-teal-700" />
              <span>Manage OPD Slots</span>
            </button>
          </div>
        </div>

        {/* Main Dashboard Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7 cols): Next In Room & Queue */}
          <div className="lg:col-span-7 space-y-6">
            {/* Active / Next In-Room Patient Focus Card */}
            {currentPatient && (
              <div className="bg-white rounded-3xl p-6 border border-teal-200 shadow-md ring-1 ring-teal-500/10 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-ping" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-teal-950">
                      Next Consultation In Queue
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">
                    Token #{currentPatient.tokenNumber}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black text-gray-900">
                      {currentPatient.patientName}
                    </h2>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">
                      {currentPatient.uhid} • {currentPatient.age}y / {currentPatient.gender} • Blood Group: <span className="font-bold text-rose-600">{currentPatient.bloodGroup}</span>
                    </p>
                  </div>
                  <StatusBadge status={currentPatient.status} />
                </div>

                {/* Patient Complaints & Triage Vitals */}
                <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 text-xs">
                  <p className="text-gray-700 leading-relaxed italic">
                    <span className="font-bold text-gray-900 not-italic">Chief Complaint: </span>
                    "{currentPatient.chiefComplaints}"
                  </p>

                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-gray-200 text-center font-mono">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-sans font-bold block">BP</span>
                      <span className="font-black text-gray-900">{currentPatient.vitals.bp}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-sans font-bold block">Pulse</span>
                      <span className="font-black text-gray-900">{currentPatient.vitals.pulse}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-sans font-bold block">SpO2</span>
                      <span className="font-black text-teal-800">{currentPatient.vitals.spo2}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-sans font-bold block">Temp</span>
                      <span className="font-black text-gray-900">{currentPatient.vitals.temp}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startConsultationForPatient(currentPatient.patientId)}
                  className="w-full py-3 bg-[#0D2E24] hover:bg-[#123e31] text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Stethoscope className="w-4 h-4 text-[#A7F3D0]" />
                  <span>Start Consultation with {currentPatient.patientName.split(' ')[0]}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Today's Live Queue Overview */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-teal-700" />
                  <h3 className="text-sm font-black text-gray-900">
                    Today's OPD Queue Roster
                  </h3>
                </div>
                <button
                  onClick={() => handleTabChange('schedule')}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                >
                  <span>Full Schedule</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {todayAppointments.slice(0, 5).map((apt) => (
                  <div
                    key={apt.id}
                    className="p-3 bg-[#fafcfb] hover:bg-gray-50 rounded-2xl border border-gray-100 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center font-mono font-bold text-gray-700 text-xs">
                        {apt.tokenNumber}
                      </span>
                      <div>
                        <h4 className="font-bold text-gray-900">
                          {apt.patientName}
                        </h4>
                        <p className="text-[11px] text-gray-400">
                          {apt.slotTime} • {apt.type}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={apt.status} size="xs" />
                      <button
                        onClick={() => startConsultationForPatient(apt.patientId)}
                        className="p-1.5 hover:bg-teal-50 text-teal-700 rounded-lg transition-colors"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Admitted Inpatient Ticker & Nursing Notes */}
          <div className="lg:col-span-5 space-y-6">
            {/* Admitted Inpatient Vitals Watch */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-teal-700" />
                  <h3 className="text-sm font-black text-gray-900">
                    Admitted Inpatients Vitals Watch
                  </h3>
                </div>
                <button
                  onClick={() => handleTabChange('ipd')}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                >
                  <span>All IPD Beds</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {admittedPatients.map((p) => {
                  const isICU = p.room.includes('ICU') || p.room.includes('CCU');
                  return (
                    <div
                      key={p.id}
                      onClick={() => handleTabChange('ipd')}
                      className="p-3.5 bg-gray-50/70 hover:bg-white rounded-2xl border border-gray-100 hover:border-teal-200 transition-all cursor-pointer space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono font-bold px-2 py-0.5 rounded-md text-[10px] ${
                              isICU
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {p.bedNumber}
                          </span>
                          <span className="font-bold text-gray-900">
                            {p.patientName}
                          </span>
                        </div>
                        <StatusBadge status={p.vitals.cmoGrade} size="xs" />
                      </div>

                      <p className="text-[11px] text-gray-500 truncate">
                        {p.diagnosis}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-mono text-gray-600 pt-1 border-t border-gray-200/60">
                        <span>HR: {p.vitals.hr}</span>
                        <span>BP: {p.vitals.bp}</span>
                        <span className="text-teal-800 font-bold">SpO2: {p.vitals.spo2}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Cath Lab / OT block */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-3xl p-5 border border-purple-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-900 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-700" />
                  <span>Next Catheterization Block</span>
                </span>
                <span className="font-mono text-purple-800 font-bold">Tomorrow 2:00 PM</span>
              </div>
              <h4 className="font-extrabold text-sm text-gray-900">
                TAVI Valve Implantation — Hybrid OR-2
              </h4>
              <p className="text-[11px] text-gray-600">
                Patient: Mr. Vikramaditya Sen (ICU-02). Cardiac Anesthesia team alerted.
              </p>
            </div>

            {/* Nursing Station Handover */}
            <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
              <h4 className="text-xs font-black uppercase text-gray-700 tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-700" />
                <span>Recent Nursing Shift Coordination</span>
              </h4>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="font-bold text-gray-800 text-[11px]">
                    Sister Maria Teresa (Cardiac ICU):
                  </p>
                  <p className="text-gray-600 text-[11px] mt-0.5">
                    "ICU-02 morning ECG uploaded. Rhythm remains normal sinus. Patient had mild sips of water."
                  </p>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="font-bold text-gray-800 text-[11px]">
                    Staff Nurse Kavita (Room 408):
                  </p>
                  <p className="text-gray-600 text-[11px] mt-0.5">
                    "Post-stent 24h telemetry uneventful. Blood sugar at 118 mg/dL."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DoctorLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {activeTab === 'dashboard' && renderDashboardOverview()}
          {activeTab === 'schedule' && <SchedulePage />}
          {activeTab === 'consultation' && <ConsultationPage />}
          {activeTab === 'prescriptions' && <PrescriptionsPage />}
          {activeTab === 'ipd' && <AdmittedPatientsPage />}
          {activeTab === 'emr' && <MedicalRecordsPage />}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'profile' && <ProfilePage />}
        </motion.div>
      </AnimatePresence>
    </DoctorLayout>
  );
};

export default DoctorDashboard;