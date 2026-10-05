import React, { useState } from 'react';
import { useDoctorStore } from '../stores/useDoctorStore';
import { StatusBadge } from '../components/common/StatusBadge';
import { WardRoundModal } from '../components/ipd/WardRoundModal';
import {
  Calendar,
  AlertTriangle,
  Stethoscope,
  CheckCircle2,
} from 'lucide-react';

// Helper to parse vitals into clean values and clinical sub-labels without vertical stretching
const parseVitals = (vitals) => {
  let hrVal = vitals.hr || '--';
  let hrSub = '';
  if (hrVal.includes('(')) {
    const parts = hrVal.split('(');
    hrVal = parts[0].trim();
    hrSub = parts[1].replace(')', '').trim();
  }

  let bpVal = vitals.bp || '--';
  let bpSub = '';
  if (bpVal.includes('mmHg')) {
    bpVal = bpVal.replace('mmHg', '').trim();
    bpSub = 'mmHg';
  }

  let spo2Val = vitals.spo2 || '--';
  let spo2Sub = '';
  if (spo2Val.includes('on')) {
    const parts = spo2Val.split('on');
    spo2Val = parts[0].trim();
    spo2Sub = '3L O₂ (NC)';
  } else if (spo2Val.includes('(')) {
    const parts = spo2Val.split('(');
    spo2Val = parts[0].trim();
    spo2Sub = parts[1].replace(')', '').trim();
  }

  return { hrVal, hrSub, bpVal, bpSub, spo2Val, spo2Sub };
};

export const AdmittedPatientsPage = () => {
  const { admittedPatients, setActiveTab, setSelectedPatientId } = useDoctorStore();

  const [wardFilter, setWardFilter] = useState('All');
  const [selectedPatientForRounds, setSelectedPatientForRounds] = useState(null);

  const filteredPatients = admittedPatients.filter((p) => {
    if (wardFilter === 'All') return true;
    if (wardFilter === 'ICU') return p.room.includes('ICU') || p.room.includes('CCU');
    if (wardFilter === 'Wards') return p.room.includes('Ward') || p.room.includes('Suite');
    return true;
  });

  const handleOpenEMR = (p) => {
    setSelectedPatientId(p.uhid);
    setActiveTab('emr');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Admitted Patients (IPD) & Rounds
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80">
              {admittedPatients.length} Under Care
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Inpatient clinical rounds, telemetry monitoring, nursing coordination notes, and discharge evaluation
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          {[
            { id: 'All', label: 'All Beds' },
            { id: 'ICU', label: 'ICU / CCU Beds' },
            { id: 'Wards', label: 'General & Private Suites' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setWardFilter(item.id)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                wardFilter === item.id
                  ? 'bg-teal-800 text-white border-teal-800 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredPatients.map((p) => {
          const isICU = p.room.includes('ICU') || p.room.includes('CCU');
          const parsed = parseVitals(p.vitals);

          return (
            <div
              key={p.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-500/70 border-t-[3px] border-t-emerald-600 ring-1 ring-emerald-500/15 shadow-xs hover:shadow-md hover:border-emerald-600 transition-all flex flex-col justify-between h-full"
            >
              <div>
                {/* Header: Bed Number + Patient Info + Status */}
                <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1.5 rounded-xl font-mono text-xs font-bold border shrink-0 ${
                        isICU
                          ? 'bg-rose-50 text-rose-700 border-rose-200/80'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {p.bedNumber}
                    </span>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-slate-900 leading-tight">
                          {p.patientName}
                        </h3>
                        <span className="text-xs text-slate-400 font-medium">
                          ({p.age}y / {p.gender})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono text-slate-400">{p.uhid}</span> • {p.room}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={p.vitals.cmoGrade} size="xs" />
                </div>

                {/* Admission & Diagnosis */}
                <div className="my-2.5 space-y-1">
                  <div className="text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                      Diagnosis:
                    </span>
                    <p className="font-semibold text-slate-800 line-clamp-1 h-[16px] leading-tight">
                      {p.diagnosis}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs text-slate-500 h-[16px] leading-tight">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      Admitted: {p.admissionDate}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-teal-800 font-medium">{p.admissionType}</span>
                  </div>
                </div>

                {/* Live Vitals Telemetry Table */}
                <div className="grid grid-cols-3 divide-x divide-slate-200/80 border border-slate-200/90 bg-slate-50/70 rounded-xl mb-2.5 text-center shadow-2xs overflow-hidden">
                  <div className="py-2 px-2 flex flex-col items-center justify-center h-[52px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">HR</span>
                    <span className="text-xs font-bold font-mono text-slate-800 leading-tight mt-0.5">{parsed.hrVal}</span>
                    <span className="text-[9.5px] font-sans text-slate-500 font-medium leading-none mt-0.5 truncate">
                      {parsed.hrSub || 'Resting'}
                    </span>
                  </div>
                  <div className="py-2 px-2 flex flex-col items-center justify-center h-[52px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">BP</span>
                    <span className="text-xs font-bold font-mono text-slate-800 leading-tight mt-0.5">{parsed.bpVal}</span>
                    <span className="text-[9.5px] font-sans text-slate-500 font-medium leading-none mt-0.5">
                      {parsed.bpSub || 'mmHg'}
                    </span>
                  </div>
                  <div className="py-2 px-2 flex flex-col items-center justify-center h-[52px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SpO2</span>
                    <span className="text-xs font-bold font-mono text-teal-700 leading-tight mt-0.5">{parsed.spo2Val}</span>
                    <span className="text-[9.5px] font-sans text-teal-800 font-medium leading-none mt-0.5 truncate">
                      {parsed.spo2Sub || 'Room Air'}
                    </span>
                  </div>
                </div>

                {/* Clinical Alerts / Status Row */}
                <div className="mb-2.5 min-h-[26px] flex items-center">
                  {p.criticalFlags && p.criticalFlags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 w-full">
                      {p.criticalFlags.map((flag, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/80 px-2.5 py-0.5 rounded-lg flex items-center gap-1.5"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>{flag}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 rounded-lg flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>No Critical Alerts • Standard Monitoring</span>
                    </span>
                  )}
                </div>

                {/* Nursing Station Update (Clean Subtle Box) */}
                <div className="p-2.5 bg-slate-50/60 rounded-xl border border-slate-200/80 mb-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">
                      Nursing Station Update:
                    </span>
                    <span className="text-slate-400 font-medium">{p.primaryNurse}</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed line-clamp-2 h-[34px] overflow-hidden">
                    {p.nursingNotes}
                  </p>
                </div>

                {/* Lab Snapshot */}
                <p className="text-xs text-slate-500 mb-2.5 line-clamp-1">
                  <strong className="text-slate-700 font-semibold">Lab Snapshot:</strong>{' '}
                  <span className="font-mono text-[11px] text-slate-600">{p.latestLabSummary}</span>
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
                <button
                  onClick={() => handleOpenEMR(p)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  Medical Records
                </button>

                <button
                  onClick={() => setSelectedPatientForRounds(p)}
                  className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer active:scale-98"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>Record Round Note</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ward Round Modal */}
      {selectedPatientForRounds && (
        <WardRoundModal
          patient={selectedPatientForRounds}
          onClose={() => setSelectedPatientForRounds(null)}
        />
      )}
    </div>
  );
};
