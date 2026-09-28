import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { VitalsGrid } from '../components/consultation/VitalsGrid';
import { DiagnosisSelector } from '../components/consultation/DiagnosisSelector';
import { RxQuickAdd } from '../components/consultation/RxQuickAdd';
import { LabOrderModal } from '../components/consultation/LabOrderModal';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  Stethoscope,
  User,
  AlertTriangle,
  HeartPulse,
  FileCheck,
  TestTube2,
  Pill,
  Clock,
  CheckCircle2,
  Calendar,
  Save,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Zap,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FileText,
  Activity,
  Check,
} from 'lucide-react';

export const ConsultationPage = () => {
  const {
    selectedPatientId,
    setSelectedPatientId,
    appointments,
    activeConsultation,
    updateConsultationDraft,
    completeConsultation,
    setActiveTab,
    addToast,
  } = useDoctorStore();

  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);
  const [consultationSeconds, setConsultationSeconds] = useState(240); // 4 mins initial
  const [lastSavedTime, setLastSavedTime] = useState('Just now');

  // Active Patient
  const patientIndex = appointments.findIndex((a) => a.patientId === selectedPatientId);
  const patient = patientIndex >= 0 ? appointments[patientIndex] : appointments[0];

  // Consultation elapsed timer
  useEffect(() => {
    const timer = setInterval(() => {
      setConsultationSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format MM:SS
  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Keyboard shortcut: Ctrl + Enter to sign and complete consultation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeConsultation]);

  // Navigate patient queue
  const handlePrevPatient = () => {
    if (patientIndex > 0) {
      setSelectedPatientId(appointments[patientIndex - 1].patientId);
      setConsultationSeconds(0);
    }
  };

  const handleNextPatient = () => {
    if (patientIndex < appointments.length - 1) {
      setSelectedPatientId(appointments[patientIndex + 1].patientId);
      setConsultationSeconds(0);
    }
  };

  // Quick-append helpers for doctor convenience
  const handleAppendComplaint = (snippet) => {
    const current = activeConsultation.chiefComplaints || '';
    const updated = current.trim() ? `${current.trim()}, ${snippet}` : snippet;
    updateConsultationDraft({ chiefComplaints: updated });
    setLastSavedTime('Just now');
  };

  const handleAppendObservation = (snippet) => {
    const current = activeConsultation.clinicalObservations || '';
    const updated = current.trim() ? `${current.trim()}. ${snippet}` : snippet;
    updateConsultationDraft({ clinicalObservations: updated });
    setLastSavedTime('Just now');
  };

  const handleAppendAdvice = (snippet) => {
    const current = activeConsultation.nursingInstructions || '';
    const updated = current.trim() ? `${current.trim()}. ${snippet}` : snippet;
    updateConsultationDraft({ nursingInstructions: updated });
    setLastSavedTime('Just now');
  };

  const handleComplete = () => {
    completeConsultation({
      chiefComplaints: activeConsultation.chiefComplaints,
      clinicalObservations: activeConsultation.clinicalObservations,
      diagnoses: activeConsultation.diagnoses,
      provisionalMedicines: activeConsultation.provisionalMedicines,
      nursingInstructions: activeConsultation.nursingInstructions,
      followUpInDays: activeConsultation.followUpInDays,
    });
    setIsCompletedModalOpen(true);
  };

  const targetMinutes = 15;
  const isOvertime = consultationSeconds > targetMinutes * 60;

  return (
    <div className="space-y-6">
      {/* 1. Patient Workstation Hero Header */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4 relative overflow-hidden">
        {/* Subtle Ambient Background Light */}
        <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-teal-500/8 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Patient Details */}
          <div className="flex items-start gap-4">
            {/* Token Badge */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-white flex flex-col items-center justify-center font-mono font-black shadow-md shadow-teal-900/15 shrink-0 ring-4 ring-teal-50">
              <span className="text-[10px] uppercase font-sans font-bold tracking-wider opacity-80 leading-none">
                Token
              </span>
              <span className="text-xl leading-tight">{patient?.tokenNumber || 'TK-01'}</span>
            </div>

            {/* Demographics */}
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {patient?.patientName}
                </h1>
                <StatusBadge status={patient?.status || 'In-Room'} />
                <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                  {patient?.type}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap font-mono">
                <span className="font-bold text-slate-800">
                  UHID: {patient?.uhid}
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-sans">
                  {patient?.age}y / {patient?.gender}
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-sans">
                  Blood Group:{' '}
                  <strong className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                    {patient?.bloodGroup}
                  </strong>
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-sans">Phone: {patient?.phone}</span>
              </div>
            </div>
          </div>

          {/* Consultation Timer & Patient Queue Switcher */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
            {/* Live Consultation Timer */}
            <div className="px-3.5 py-2 bg-slate-50/80 rounded-2xl border border-slate-200/80 flex items-center gap-2.5 shadow-2xs">
              <div className={`p-1.5 rounded-xl ${isOvertime ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-teal-100 text-teal-800'}`}>
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                    Session Duration
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${isOvertime ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {isOvertime ? 'Overtime' : 'On Pace'}
                  </span>
                </div>
                <span className="text-sm font-black font-mono text-slate-900 block">
                  {formatTimer(consultationSeconds)} <span className="text-[10px] text-slate-400 font-normal font-sans">/ 15m target</span>
                </span>
              </div>
            </div>

            {/* Quick Patient Switcher */}
            <div className="flex items-center gap-1 bg-slate-50/80 p-1 rounded-2xl border border-slate-200/80 shadow-2xs">
              <button
                type="button"
                onClick={handlePrevPatient}
                disabled={patientIndex <= 0}
                className="p-2 rounded-xl text-slate-600 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Previous Patient in Queue"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={selectedPatientId}
                onChange={(e) => {
                  setSelectedPatientId(e.target.value);
                  setConsultationSeconds(0);
                }}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-1 focus:ring-teal-700 cursor-pointer shadow-2xs"
              >
                {appointments.map((a, i) => (
                  <option key={a.id} value={a.patientId}>
                    #{a.tokenNumber} - {a.patientName} ({a.status})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleNextPatient}
                disabled={patientIndex >= appointments.length - 1}
                className="p-2 rounded-xl text-slate-600 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Next Patient in Queue"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Allergy & Medical Warning Bar */}
        <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs relative z-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-rose-900 bg-rose-50 border border-rose-200/80 px-3 py-1.5 rounded-xl shadow-2xs">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="font-extrabold uppercase text-[10px] tracking-wider text-rose-700">Allergies:</span>
              <span className="font-bold">{patient?.allergies?.join(', ') || 'NKDA (No known drug allergies)'}</span>
            </div>

            <div className="flex items-center gap-2 text-sky-900 bg-sky-50 border border-sky-200/80 px-3 py-1.5 rounded-xl shadow-2xs">
              <HeartPulse className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span className="font-extrabold uppercase text-[10px] tracking-wider text-sky-700">Chronic:</span>
              <span className="font-semibold">{patient?.chronicConditions?.join(', ') || 'None reported'}</span>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('emr')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 hover:text-teal-950 hover:underline cursor-pointer ml-auto"
          >
            <FileText className="w-3.5 h-3.5 text-teal-700" />
            <span>View Full Patient EMR Timeline →</span>
          </button>
        </div>
      </div>

      {/* 2. Real-Time Triage Vitals HUD */}
      <VitalsGrid vitals={patient?.vitals} />

      {/* 3. Main Clinical Workstation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Complaints, Examination & Diagnostics (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card A: Chief Complaints & HPI */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-teal-700" />
                <span>Chief Complaints & History of Present Illness *</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400">
                Auto-saved
              </span>
            </div>

            {/* Quick Symptom Insert Chips */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Quick Insert Symptoms:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Chest Heaviness',
                  'Exertional Dyspnea',
                  'Palpitations',
                  'Syncope / Dizziness',
                  'Bilateral Pedal Edema',
                  'Diaphoresis',
                  'Fatigue on Minimal Exertion',
                ].map((symptom) => (
                  <button
                    type="button"
                    key={symptom}
                    onClick={() => handleAppendComplaint(symptom)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/80 hover:border-teal-300 transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-teal-600" />
                    <span>{symptom}</span>
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={activeConsultation.chiefComplaints}
              onChange={(e) => {
                updateConsultationDraft({ chiefComplaints: e.target.value });
                setLastSavedTime('Just now');
              }}
              placeholder="Record patient complaints, onset, duration, character, radiation, relieving factors..."
              className="w-full p-3.5 bg-slate-50/60 border border-slate-200 rounded-2xl text-xs text-slate-900 leading-relaxed placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 transition-all"
            />
          </div>

          {/* Card B: Physical Examination & Clinical Findings */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-teal-700" />
                <span>Physical Examination & Clinical Observations</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400">
                Cardiovascular / Systemic
              </span>
            </div>

            {/* Quick Clinical Finding Chips */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Quick Clinical Findings:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'S1 S2 Normal, No Murmurs',
                  'Vesicular Breath Sounds',
                  'JVP Not Elevated',
                  'Pedal Edema Negative',
                  'Radial Pulses Synchronous',
                  'Soft, Non-tender Abdomen',
                ].map((finding) => (
                  <button
                    type="button"
                    key={finding}
                    onClick={() => handleAppendObservation(finding)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/80 hover:border-teal-300 transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-teal-600" />
                    <span>{finding}</span>
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={activeConsultation.clinicalObservations}
              onChange={(e) => {
                updateConsultationDraft({ clinicalObservations: e.target.value });
                setLastSavedTime('Just now');
              }}
              placeholder="Cardiovascular exam (S1 S2, murmurs, JVP), chest auscultation, peripheral pulses, edema..."
              className="w-full p-3.5 bg-slate-50/60 border border-slate-200 rounded-2xl text-xs text-slate-900 leading-relaxed placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 transition-all"
            />
          </div>

          {/* Card C: ICD-10 Diagnosis Selector */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-teal-700" />
                <span>Provisional & Final Diagnoses (ICD-10)</span>
              </label>
              <span className="text-[10px] font-mono text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                {activeConsultation.diagnoses?.length || 0} Diagnoses Added
              </span>
            </div>

            <DiagnosisSelector
              selectedDiagnoses={activeConsultation.diagnoses}
              onChange={(diagnoses) => {
                updateConsultationDraft({ diagnoses });
                setLastSavedTime('Just now');
              }}
            />
          </div>

          {/* Card D: Diagnostic Laboratory & Imaging Requisitions */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <TestTube2 className="w-4 h-4 text-purple-700" />
                <span>Diagnostic Investigation Orders</span>
              </label>

              <button
                type="button"
                onClick={() => setIsLabModalOpen(true)}
                className="px-3.5 py-1.5 bg-gradient-to-r from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 text-purple-900 text-xs font-bold rounded-xl border border-purple-200/80 transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-purple-700" />
                <span>Order Labs & Scans</span>
              </button>
            </div>

            {activeConsultation.orderedLabs?.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {activeConsultation.orderedLabs.map((lab, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-950 border border-purple-200 px-3 py-1 rounded-xl text-xs font-bold shadow-2xs"
                  >
                    <TestTube2 className="w-3.5 h-3.5 text-purple-700" />
                    <span>{lab}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic bg-slate-50/60 p-3 rounded-2xl border border-dashed border-slate-200">
                No diagnostic investigations requisitioned for this visit. Click "+ Order Labs & Scans" to requisition pathology or imaging.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Prescriptions, Care Plan & Complete Action (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card E: Medication Prescription Pad */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Pill className="w-4 h-4 text-teal-700" />
                <span>Medication Prescription Pad</span>
              </label>
              <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                {activeConsultation.provisionalMedicines?.length || 0} Drugs Prescribed
              </span>
            </div>

            <RxQuickAdd
              medicines={activeConsultation.provisionalMedicines}
              onChange={(provisionalMedicines) => {
                updateConsultationDraft({ provisionalMedicines });
                setLastSavedTime('Just now');
              }}
            />
          </div>

          {/* Card F: Nursing Instructions & Follow-up Scheduling */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
            {/* Care Advice & Nursing Directions */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>Care Advice & Dietary Directions</span>
                <span className="text-[10px] text-slate-400 font-normal">Discharged to Patient</span>
              </label>

              {/* Quick Advice Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Low Salt Diet (<2g/day)',
                  'Daily Morning BP Log',
                  'Fluid Limit 1.5L',
                  'Avoid Strenuous Exertion',
                  'Emergency SOS Protocol',
                ].map((advice) => (
                  <button
                    type="button"
                    key={advice}
                    onClick={() => handleAppendAdvice(advice)}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-900 border border-slate-200/80 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-2.5 h-2.5 text-teal-600" />
                    <span>{advice}</span>
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={activeConsultation.nursingInstructions}
                onChange={(e) => {
                  updateConsultationDraft({ nursingInstructions: e.target.value });
                  setLastSavedTime('Just now');
                }}
                placeholder="Low-salt diet, keep hydration log, check BP every morning..."
                className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>

            {/* Follow-up Interval */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-black text-slate-800 uppercase tracking-wider block">
                Next Follow-Up Review
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[7, 14, 30, 60].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => updateConsultationDraft({ followUpInDays: days })}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-2xs ${
                      activeConsultation.followUpInDays === days
                        ? 'bg-teal-800 text-white border-teal-800 shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            {/* Complete Consultation CTA */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={handleComplete}
                className="w-full py-4 px-5 bg-gradient-to-r from-teal-800 to-teal-900 hover:from-teal-900 hover:to-teal-950 text-white font-extrabold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-teal-900/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
                <span>Complete Consultation & Sign EMR</span>
              </button>

              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 font-mono">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                  <span>Legally Signed Electronic Record</span>
                </span>
                <span>Shortcut: <kbd className="px-1 py-0.5 bg-slate-100 rounded text-slate-600 font-bold border border-slate-200">Ctrl+Enter</kbd></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lab Order Modal */}
      {isLabModalOpen && (
        <LabOrderModal
          currentOrders={activeConsultation.orderedLabs}
          onClose={() => setIsLabModalOpen(false)}
          onSave={(labs, priority, notes) => {
            updateConsultationDraft({ orderedLabs: labs });
            addToast(`Ordered ${labs.length} diagnostic tests (${priority})`, 'success');
          }}
        />
      )}

      {/* Consultation Completed Confirmation Modal */}
      {isCompletedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsCompletedModalOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center z-10 border border-slate-200/80 space-y-4"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                Consultation Completed & Signed
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Electronic records for <strong>{patient?.patientName}</strong> have been digitally signed. Prescriptions and investigations dispatched to pharmacy and diagnostics lab.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  setActiveTab('prescriptions');
                }}
                className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-2xl border border-slate-200/80 transition-all cursor-pointer shadow-2xs"
              >
                View Prescription
              </button>
              <button
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  handleNextPatient();
                  setActiveTab('schedule');
                }}
                className="flex-1 py-3 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Next Patient</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
