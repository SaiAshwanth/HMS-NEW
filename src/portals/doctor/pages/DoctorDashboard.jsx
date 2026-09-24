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
import { AnimatedCounter } from '../components/common/AnimatedCounter';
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
  BarChart3,
  Award,
  Users,
  Heart,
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

  const [highlightedKpiIndex, setHighlightedKpiIndex] = useState(0);
  const [isKpiPaused, setIsKpiPaused] = useState(false);

  // Automatically cycle highlight across the 4 KPI overview cards every 3 seconds
  useEffect(() => {
    if (isKpiPaused) return;
    const interval = setInterval(() => {
      setHighlightedKpiIndex((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, [isKpiPaused]);

  // Sync tab with URL search parameter (?tab=...)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      if (tabParam !== activeTab) {
        setActiveTab(tabParam);
      }
    } else {
      if (activeTab !== 'dashboard') {
        setActiveTab('dashboard');
      }
    }
  }, [searchParams]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If unauthenticated, show Doctor Login
  if (!isAuthenticated) {
    return <DoctorLogin />;
  }

  // Dashboard Overview Sub-Component
  const renderDashboardOverview = () => {
    // Dynamic date that automatically changes day by day
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const todayFormatted = now.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const matchedAppointments = appointments.filter(
      (a) => a.appointmentDate === todayStr || a.appointmentDate === '2026-09-22'
    );
    const todayAppointments = matchedAppointments.length > 0 ? matchedAppointments : appointments;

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
        <div className="relative overflow-hidden bg-gradient-to-r from-[#0A261D] via-[#0F3528] to-[#154636] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(10,38,29,0.15)] border border-emerald-500/20">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-8">
            <Activity className="w-72 h-72 text-teal-300" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#A7F3D0] text-xs font-bold uppercase tracking-widest backdrop-blur-xs border border-white/15 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Cardiology Clinic • Suite 302 • Active Duty</span>
                </div>
                {/* Bright Luminous Dynamic Date Badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 text-[#A7F3D0] text-xs font-extrabold border border-emerald-400/40 backdrop-blur-xs shadow-[0_0_12px_rgba(52,211,153,0.25)]">
                  <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{todayFormatted}</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Good day, {activeDoctor.name}
              </h1>

              <p className="text-xs text-teal-100/90 max-w-xl leading-relaxed">
                You have <span className="font-bold text-white">{waitingOrInRoom.length} patients</span> currently waiting in OPD queue and <span className="font-bold text-white">{admittedPatients.length} admitted inpatients</span> under your direct clinical care today.
              </p>

              {/* Quick status summary chips with Automated Count-Up */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="px-2.5 py-1 rounded-lg bg-black/20 text-[#A7F3D0] text-[11px] font-semibold border border-white/10">
                  Queue: <strong className="text-white"><AnimatedCounter value={waitingOrInRoom.length} /></strong> Waiting
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-black/20 text-[#A7F3D0] text-[11px] font-semibold border border-white/10">
                  Inpatients: <strong className="text-white"><AnimatedCounter value={admittedPatients.length} /></strong> Under Care
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-black/20 text-[#A7F3D0] text-[11px] font-semibold border border-white/10">
                  Completed: <strong className="text-white"><AnimatedCounter value={completedCount} /></strong> Consulted
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => currentPatient && startConsultationForPatient(currentPatient.patientId)}
                className="px-5 py-3.5 bg-[#A7F3D0] hover:bg-emerald-300 text-[#0A261D] font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all flex items-center gap-2 cursor-pointer hover:shadow-emerald-900/30"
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
            isHighlighted={highlightedKpiIndex === 0}
            onMouseEnter={() => {
              setIsKpiPaused(true);
              setHighlightedKpiIndex(0);
            }}
            onMouseLeave={() => setIsKpiPaused(false)}
          />

          <StatCard
            title="Admitted Patients (IPD)"
            value={`${admittedPatients.length}`}
            badgeText="2 ICU / 2 Ward"
            badgeType="indigo"
            icon={BedDouble}
            subtitle="Cardiac ICU, CCU & Step-down beds"
            onClick={() => handleTabChange('ipd')}
            isHighlighted={highlightedKpiIndex === 1}
            onMouseEnter={() => {
              setIsKpiPaused(true);
              setHighlightedKpiIndex(1);
            }}
            onMouseLeave={() => setIsKpiPaused(false)}
          />

          <StatCard
            title="Emergency Alerts"
            value={`${criticalAlerts.length}`}
            badgeText={criticalAlerts.length > 0 ? 'Code Blue / STEMI' : 'All Clear'}
            badgeType={criticalAlerts.length > 0 ? 'rose' : 'teal'}
            icon={AlertTriangle}
            subtitle="Casualty trauma & critical lab notifications"
            onClick={() => handleTabChange('consultation')}
            isHighlighted={highlightedKpiIndex === 2}
            onMouseEnter={() => {
              setIsKpiPaused(true);
              setHighlightedKpiIndex(2);
            }}
            onMouseLeave={() => setIsKpiPaused(false)}
          />

          <StatCard
            title="Clinical Volume"
            value={`${clinicalStats.monthlyConsultations}`}
            badgeText="+14% this month"
            badgeType="amber"
            icon={TrendingUp}
            subtitle="98.4% patient satisfaction rating"
            onClick={() => handleTabChange('reports')}
            isHighlighted={highlightedKpiIndex === 3}
            onMouseEnter={() => {
              setIsKpiPaused(true);
              setHighlightedKpiIndex(3);
            }}
            onMouseLeave={() => setIsKpiPaused(false)}
          />
        </div>

        {/* KPI Auto-Highlight Telemetry Indicator */}
        <div className="flex items-center justify-between px-2 -mt-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-bold text-slate-400 tracking-wide">
              Live Clinical Telemetry • Auto-Highlight Active
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { id: 0, label: "Today's Appointments" },
              { id: 1, label: 'Admitted Patients' },
              { id: 2, label: 'Emergency Alerts' },
              { id: 3, label: 'Clinical Volume' },
            ].map((card) => (
              <button
                key={card.id}
                onClick={() => {
                  setHighlightedKpiIndex(card.id);
                  setIsKpiPaused(true);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  highlightedKpiIndex === card.id
                    ? 'w-6 bg-[#0D2E24]'
                    : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
                title={`Focus: ${card.label}`}
              />
            ))}
          </div>
        </div>

        {/* Quick Action Shortcuts Bar */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
            Quick Actions:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleTabChange('schedule')}
              className="px-3.5 py-1.5 bg-slate-50 hover:bg-teal-50/80 hover:text-teal-900 hover:border-teal-300 text-slate-700 text-xs font-bold rounded-xl border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <CalendarDays className="w-3.5 h-3.5 text-teal-700" />
              <span>View Roster</span>
            </button>
            <button
              onClick={() => handleTabChange('prescriptions')}
              className="px-3.5 py-1.5 bg-slate-50 hover:bg-teal-50/80 hover:text-teal-900 hover:border-teal-300 text-slate-700 text-xs font-bold rounded-xl border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Pill className="w-3.5 h-3.5 text-teal-700" />
              <span>Write Prescription</span>
            </button>
            <button
              onClick={() => handleTabChange('ipd')}
              className="px-3.5 py-1.5 bg-slate-50 hover:bg-teal-50/80 hover:text-teal-900 hover:border-teal-300 text-slate-700 text-xs font-bold rounded-xl border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <BedDouble className="w-3.5 h-3.5 text-teal-700" />
              <span>Ward Round Notes</span>
            </button>
            <button
              onClick={() => handleTabChange('emr')}
              className="px-3.5 py-1.5 bg-slate-50 hover:bg-teal-50/80 hover:text-teal-900 hover:border-teal-300 text-slate-700 text-xs font-bold rounded-xl border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <FileText className="w-3.5 h-3.5 text-teal-700" />
              <span>Search Patient EMR</span>
            </button>
            <button
              onClick={() => handleTabChange('profile')}
              className="px-3.5 py-1.5 bg-slate-50 hover:bg-teal-50/80 hover:text-teal-900 hover:border-teal-300 text-slate-700 text-xs font-bold rounded-xl border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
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
              <div className="bg-white rounded-3xl p-6 border border-teal-200/80 shadow-[0_4px_24px_rgba(13,46,36,0.05)] ring-1 ring-teal-500/15 space-y-4">
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-ping" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-teal-950">
                      Next Consultation In Queue
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/80 shadow-2xs">
                    Token #{currentPatient.tokenNumber}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      {currentPatient.patientName}
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {currentPatient.uhid} • {currentPatient.age}y / {currentPatient.gender} • Blood Group: <span className="font-bold text-rose-600">{currentPatient.bloodGroup}</span>
                    </p>
                  </div>
                  <StatusBadge status={currentPatient.status} />
                </div>

                {/* Patient Complaints & Triage Vitals */}
                <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/70 space-y-3 text-xs">
                  <p className="text-slate-700 leading-relaxed italic">
                    <span className="font-bold text-slate-900 not-italic">Chief Complaint: </span>
                    "{currentPatient.chiefComplaints}"
                  </p>

                  <div className="grid grid-cols-4 gap-2 pt-2.5 border-t border-slate-200/80 text-center font-mono">
                    <div className="p-2 bg-white rounded-xl border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">BP</span>
                      <span className="font-black text-slate-900">{currentPatient.vitals.bp}</span>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Pulse</span>
                      <span className="font-black text-slate-900">{currentPatient.vitals.pulse}</span>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">SpO2</span>
                      <span className="font-black text-emerald-700">{currentPatient.vitals.spo2}</span>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Temp</span>
                      <span className="font-black text-slate-900">{currentPatient.vitals.temp}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startConsultationForPatient(currentPatient.patientId)}
                  className="w-full py-3.5 bg-[#0D2E24] hover:bg-[#154638] text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Stethoscope className="w-4 h-4 text-[#A7F3D0]" />
                  <span>Start Consultation with {currentPatient.patientName.split(' ')[0]}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Today's Live Queue Overview */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-teal-700" />
                  <h3 className="text-sm font-black text-slate-900">
                    Today's OPD Queue Roster
                  </h3>
                </div>
                <button
                  onClick={() => handleTabChange('schedule')}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
                >
                  <span>Full Schedule</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {todayAppointments.slice(0, 5).map((apt) => (
                  <div
                    key={apt.id}
                    className="p-3.5 bg-slate-50/70 hover:bg-slate-100/70 rounded-2xl border border-slate-200/70 transition-all flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-mono font-bold text-slate-800 text-xs shadow-2xs">
                        {apt.tokenNumber}
                      </span>
                      <div>
                        <h4 className="font-bold text-slate-900">
                          {apt.patientName}
                        </h4>
                        <p className="text-[11px] text-slate-400 font-medium">
                          {apt.slotTime} • {apt.type}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={apt.status} size="xs" />
                      <button
                        onClick={() => startConsultationForPatient(apt.patientId)}
                        className="p-1.5 hover:bg-teal-100/70 text-teal-800 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-teal-200"
                        title="Start consultation"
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
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-teal-700" />
                  <h3 className="text-sm font-black text-slate-900">
                    Admitted Inpatients Vitals Watch
                  </h3>
                </div>
                <button
                  onClick={() => handleTabChange('ipd')}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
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
                      className="p-3.5 bg-slate-50/70 hover:bg-white rounded-2xl border border-slate-200/70 hover:border-teal-300 hover:shadow-xs transition-all cursor-pointer space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono font-bold px-2 py-0.5 rounded-md text-[10px] border ${
                              isICU
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-sky-50 text-sky-800 border-sky-200'
                            }`}
                          >
                            {p.bedNumber}
                          </span>
                          <span className="font-bold text-slate-900">
                            {p.patientName}
                          </span>
                        </div>
                        <StatusBadge status={p.vitals.cmoGrade} size="xs" />
                      </div>

                      <p className="text-[11px] text-slate-500 truncate">
                        {p.diagnosis}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 pt-1.5 border-t border-slate-200/70">
                        <span>HR: <strong className="text-slate-800">{p.vitals.hr}</strong></span>
                        <span>BP: <strong className="text-slate-800">{p.vitals.bp}</strong></span>
                        <span className="text-emerald-700 font-bold">SpO2: {p.vitals.spo2}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Cath Lab / OT block */}
            <div className="bg-gradient-to-br from-indigo-50/60 via-purple-50/60 to-purple-100/40 rounded-3xl p-5 border border-purple-200/80 text-xs space-y-2 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-900 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-700" />
                  <span>Next Catheterization Block</span>
                </span>
                <span className="font-mono text-purple-800 font-bold">Tomorrow 2:00 PM</span>
              </div>
              <h4 className="font-extrabold text-sm text-slate-900">
                TAVI Valve Implantation — Hybrid OR-2
              </h4>
              <p className="text-[11px] text-slate-600">
                Patient: Mr. Vikramaditya Sen (ICU-02). Cardiac Anesthesia team alerted.
              </p>
            </div>

            {/* Nursing Station Handover */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-700" />
                <span>Recent Nursing Shift Coordination</span>
              </h4>
              <div className="space-y-2 text-xs">
                <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/60">
                  <p className="font-bold text-slate-800 text-[11px]">
                    Sister Maria Teresa (Cardiac ICU):
                  </p>
                  <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                    "ICU-02 morning ECG uploaded. Rhythm remains normal sinus. Patient had mild sips of water."
                  </p>
                </div>
                <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/60">
                  <p className="font-bold text-slate-800 text-[11px]">
                    Staff Nurse Kavita (Room 408):
                  </p>
                  <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                    "Post-stent 24h telemetry uneventful. Blood sugar at 118 mg/dL."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical Reports & Performance Analytics (Scroll-Triggered Animated Counters) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-800 border border-teal-100 shadow-2xs">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-slate-900 tracking-tight">
                    Clinical Reports & Performance Analytics
                  </h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Live Audit Sync
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automated physician efficiency, workload distribution, and patient satisfaction ratings
                </p>
              </div>
            </div>

            <button
              onClick={() => handleTabChange('reports')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-50 hover:bg-teal-50 text-teal-800 hover:text-teal-950 text-xs font-bold rounded-xl border border-slate-200/80 transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
            >
              <span>View Full Analytics Report</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4 Performance Metric Cards with Automated Count-Up on Scroll */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Monthly Load
                </span>
                <Users className="w-4 h-4 text-teal-700" />
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                <AnimatedCounter value={clinicalStats.monthlyConsultations} />
              </div>
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>+14% vs previous month</span>
              </p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Avg Consult Time
                </span>
                <Clock className="w-4 h-4 text-indigo-700" />
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                <AnimatedCounter value={`${clinicalStats.averageConsultationTimeMins}m`} />
              </div>
              <p className="text-[11px] text-indigo-700 font-semibold">
                Target: 15–20 mins per patient
              </p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Satisfaction Score
                </span>
                <Heart className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                <AnimatedCounter value={`${clinicalStats.patientSatisfactionPercent}%`} />
              </div>
              <p className="text-[11px] text-teal-800 font-semibold flex items-center gap-1">
                <Award className="w-3 h-3 text-teal-700" />
                <span>Top 2% Hospital benchmark</span>
              </p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  EMR Audit Quality
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                <AnimatedCounter value={`${clinicalStats.completionRatePercent}%`} />
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                4 cancellations / 342 scheduled
              </p>
            </div>
          </div>

          {/* Workload Progress Stack & Top Diagnoses with Scroll-Triggered Growth */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Workload Breakdown */}
            <div className="p-4 sm:p-5 bg-slate-50/50 rounded-2xl border border-slate-200/70 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">
                  Department Workload Distribution
                </h4>
                <span className="text-[11px] font-mono text-slate-500 font-bold">
                  Total: <AnimatedCounter value={clinicalStats.monthlyConsultations} /> Cases
                </span>
              </div>

              {/* Stacked Animated Progress Bar */}
              <div className="h-3.5 w-full rounded-full bg-slate-200/70 overflow-hidden flex shadow-2xs">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '72%' }}
                  viewport={{ once: false }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="bg-teal-700 h-full"
                  title="OPD Clinic: 72%"
                />
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '19%' }}
                  viewport={{ once: false }}
                  transition={{ duration: 1.1, delay: 0.1, ease: 'easeOut' }}
                  className="bg-sky-500 h-full"
                  title="IPD Rounds: 19%"
                />
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '9%' }}
                  viewport={{ once: false }}
                  transition={{ duration: 1.1, delay: 0.2, ease: 'easeOut' }}
                  className="bg-rose-500 h-full"
                  title="Casualty / STEMI: 9%"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-700 shrink-0" />
                  <span className="font-semibold text-slate-700 truncate">
                    OPD (<AnimatedCounter value="72%" />)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0" />
                  <span className="font-semibold text-slate-700 truncate">
                    IPD (<AnimatedCounter value="19%" />)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="font-semibold text-slate-700 truncate">
                    Casualty (<AnimatedCounter value="9%" />)
                  </span>
                </div>
              </div>
            </div>

            {/* Top 3 Diagnoses Progress */}
            <div className="p-4 sm:p-5 bg-slate-50/50 rounded-2xl border border-slate-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">
                  Top 3 Clinical Diagnoses (ICD-10)
                </h4>
                <span className="text-[11px] font-bold text-teal-800">High Volume</span>
              </div>

              <div className="space-y-3">
                {clinicalStats.topDiagnoses.slice(0, 3).map((diag, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 truncate pr-2">{diag.name}</span>
                      <span className="font-mono text-slate-500 font-semibold shrink-0">
                        <AnimatedCounter value={diag.count} /> pts (<AnimatedCounter value={`${diag.percent}%`} />)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200/70 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${diag.percent}%` }}
                        viewport={{ once: false }}
                        transition={{ duration: 1, delay: idx * 0.1, ease: 'easeOut' }}
                        className="h-full bg-teal-700 rounded-full"
                      />
                    </div>
                  </div>
                ))}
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