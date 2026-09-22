import React, { useState } from 'react';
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
  ShieldCheck,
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

  // Active Patient
  const patient =
    appointments.find((a) => a.patientId === selectedPatientId) || appointments[0];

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

  return (
    <div className="space-y-6">
      {/* Patient Header Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Patient Details */}
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 font-mono font-black text-lg shadow-xs">
              {patient?.tokenNumber || 'A-01'}
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-black text-gray-900 tracking-tight">
                  {patient?.patientName}
                </h1>
                <StatusBadge status={patient?.status || 'In-Room'} />
                <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                  {patient?.type}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-gray-500 mt-1.5 flex-wrap">
                <span className="font-mono font-semibold text-gray-800">
                  UHID: {patient?.uhid}
                </span>
                <span className="text-gray-300">•</span>
                <span>
                  {patient?.age} Years / {patient?.gender}
                </span>
                <span className="text-gray-300">•</span>
                <span>
                  Blood Group:{' '}
                  <span className="font-black text-rose-600">{patient?.bloodGroup}</span>
                </span>
                <span className="text-gray-300">•</span>
                <span>Phone: {patient?.phone}</span>
              </div>
            </div>
          </div>

          {/* Patient Switcher Dropdown */}
          <div className="flex items-center gap-2 self-start lg:self-center">
            <span className="text-[11px] font-bold text-gray-400 uppercase">
              Queue:
            </span>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:ring-1 focus:ring-teal-700"
            >
              {appointments.map((a) => (
                <option key={a.id} value={a.patientId}>
                  {a.tokenNumber} - {a.patientName} ({a.status})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Allergy & Medical Alerts Bar */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-rose-800 bg-rose-50/70 border border-rose-200 px-3 py-1 rounded-xl">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span className="font-bold">Drug Allergies:</span>
            <span>{patient?.allergies?.join(', ') || 'NKDA (No known drug allergies)'}</span>
          </div>

          <div className="flex items-center gap-2 text-sky-800 bg-sky-50/70 border border-sky-200 px-3 py-1 rounded-xl">
            <span className="font-bold">Chronic History:</span>
            <span>{patient?.chronicConditions?.join(', ') || 'None reported'}</span>
          </div>

          <button
            onClick={() => setActiveTab('emr')}
            className="text-xs font-bold text-teal-700 hover:text-teal-900 underline ml-auto"
          >
            View Longitudinal EMR Timeline →
          </button>
        </div>
      </div>

      {/* Real-time Triage Vitals */}
      <VitalsGrid vitals={patient?.vitals} />

      {/* Main Clinical Workstation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Complaints, Examination & Diagnostics (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Chief Complaints & History of Present Illness */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-teal-700" />
                <span>Chief Complaints & History of Present Illness *</span>
              </label>
            </div>

            <textarea
              rows={3}
              value={activeConsultation.chiefComplaints}
              onChange={(e) =>
                updateConsultationDraft({ chiefComplaints: e.target.value })
              }
              placeholder="Record patient complaints, onset, duration, character, radiation, relieving factors..."
              className="w-full p-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-xs text-gray-900 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          {/* Physical Examination & Clinical Findings */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
            <label className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-700" />
              <span>Physical Examination & Clinical Observations</span>
            </label>

            <textarea
              rows={3}
              value={activeConsultation.clinicalObservations}
              onChange={(e) =>
                updateConsultationDraft({ clinicalObservations: e.target.value })
              }
              placeholder="Cardiovascular exam (S1 S2, murmurs, JVP), chest auscultation, peripheral pulses, edema..."
              className="w-full p-3 bg-gray-50/70 border border-gray-200 rounded-2xl text-xs text-gray-900 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          {/* ICD-10 Diagnosis Selector */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
            <label className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-teal-700" />
              <span>Provisional & Final Diagnoses (ICD-10)</span>
            </label>

            <DiagnosisSelector
              selectedDiagnoses={activeConsultation.diagnoses}
              onChange={(diagnoses) => updateConsultationDraft({ diagnoses })}
            />
          </div>

          {/* Diagnostic Investigation Orders */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <TestTube2 className="w-4 h-4 text-purple-700" />
                <span>Laboratory & Imaging Orders ({activeConsultation.orderedLabs?.length || 0})</span>
              </label>

              <button
                type="button"
                onClick={() => setIsLabModalOpen(true)}
                className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold rounded-xl border border-purple-200 transition-colors"
              >
                + Order Tests
              </button>
            </div>

            {activeConsultation.orderedLabs?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {activeConsultation.orderedLabs.map((lab, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-900 border border-purple-200 px-3 py-1 rounded-xl text-xs font-semibold"
                  >
                    <TestTube2 className="w-3 h-3 text-purple-700" />
                    <span>{lab}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">
                No diagnostic investigations ordered for this visit. Click "+ Order Tests" to requisition lab work or scans.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Prescriptions & Complete Action (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Medication Pad */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <Pill className="w-4 h-4 text-teal-700" />
                <span>Medication Prescription Pad</span>
              </label>
              <span className="text-[10px] font-mono text-gray-400">
                {activeConsultation.provisionalMedicines?.length || 0} Drugs
              </span>
            </div>

            <RxQuickAdd
              medicines={activeConsultation.provisionalMedicines}
              onChange={(provisionalMedicines) =>
                updateConsultationDraft({ provisionalMedicines })
              }
            />
          </div>

          {/* Nursing Instructions & Follow-up Scheduling */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-4">
            <div>
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1.5">
                Care Advice & Nursing Directions
              </label>
              <textarea
                rows={2}
                value={activeConsultation.nursingInstructions}
                onChange={(e) =>
                  updateConsultationDraft({ nursingInstructions: e.target.value })
                }
                placeholder="Low-salt diet, keep hydration log, check BP every morning..."
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1.5">
                Follow-Up Interval
              </label>
              <div className="flex items-center gap-2">
                {[7, 14, 30, 60].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => updateConsultationDraft({ followUpInDays: days })}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      activeConsultation.followUpInDays === days
                        ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            {/* Complete Consultation Button */}
            <div className="pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={handleComplete}
                className="w-full py-3.5 px-4 bg-[#0D2E24] hover:bg-[#123e31] text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-[#0D2E24]/20 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-[#A7F3D0]" />
                <span>Complete Consultation & Sign EMR</span>
              </button>
              <p className="text-[10px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-teal-700" />
                Creates digital prescription and saves to patient medical record
              </p>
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
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 text-center z-10 border border-gray-100">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-black text-gray-900">
              Consultation Successfully Completed!
            </h3>
            <p className="text-xs text-gray-500 mt-1 mb-5">
              Electronic records signed. Prescription and follow-up timeline dispatched to patient profile.
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  setActiveTab('prescriptions');
                }}
                className="flex-1 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold rounded-xl border border-teal-200 transition-colors"
              >
                View Prescription
              </button>
              <button
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  setActiveTab('schedule');
                }}
                className="flex-1 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Next Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
