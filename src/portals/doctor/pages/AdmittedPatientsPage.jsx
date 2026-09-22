import React, { useState } from 'react';
import { useDoctorStore } from '../stores/useDoctorStore';
import { StatusBadge } from '../components/common/StatusBadge';
import { WardRoundModal } from '../components/ipd/WardRoundModal';
import {
  BedDouble,
  HeartPulse,
  Activity,
  AlertTriangle,
  UserCheck,
  Calendar,
  FileText,
  Clock,
  CheckCircle2,
  Stethoscope,
  Plus,
} from 'lucide-react';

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
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              Admitted Patients (IPD) & Rounds
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
              {admittedPatients.length} Under Care
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Inpatient clinical rounds, telemetry monitoring, nursing coordination notes, and discharge evaluation
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-center">
          {['All', 'ICU', 'Wards'].map((filter) => (
            <button
              key={filter}
              onClick={() => setWardFilter(filter)}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                wardFilter === filter
                  ? 'bg-sky-700 text-white border-sky-700 shadow-xs'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {filter === 'All' ? 'All Beds' : filter === 'ICU' ? 'ICU / CCU Beds' : 'General & Private Suites'}
            </button>
          ))}
        </div>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredPatients.map((p) => {
          const isICU = p.room.includes('ICU') || p.room.includes('CCU');

          return (
            <div
              key={p.id}
              className={`bg-white rounded-3xl p-6 border transition-all shadow-xs hover:shadow-md flex flex-col justify-between ${
                isICU
                  ? 'border-rose-200/80 bg-gradient-to-b from-rose-50/20 to-white'
                  : 'border-gray-200 hover:border-sky-300'
              }`}
            >
              <div>
                {/* Top Bed Header */}
                <div className="flex items-start justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-mono font-black border ${
                        isICU
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-sky-50 text-sky-800 border-sky-200'
                      }`}
                    >
                      <span className="text-[9px] uppercase font-sans font-bold leading-none">
                        Bed
                      </span>
                      <span className="text-xs">{p.bedNumber}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-gray-900">
                          {p.patientName}
                        </h3>
                        <span className="text-xs text-gray-500">
                          ({p.age}y / {p.gender})
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 font-mono">
                        {p.uhid} • {p.room}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={p.vitals.cmoGrade} size="xs" />
                </div>

                {/* Admission Info */}
                <div className="my-3 space-y-1.5">
                  <div className="flex items-baseline gap-2 text-xs">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Diagnosis:
                    </span>
                    <span className="font-bold text-gray-800 line-clamp-1">
                      {p.diagnosis}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      Admitted: {p.admissionDate}
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="text-teal-800 font-semibold">{p.admissionType}</span>
                  </div>
                </div>

                {/* Live Vitals Ticker */}
                <div className="p-3 bg-gray-50/80 rounded-2xl border border-gray-100 mb-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">HR</span>
                    <span className="text-xs font-black font-mono text-gray-900">{p.vitals.hr}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">BP</span>
                    <span className="text-xs font-black font-mono text-gray-900">{p.vitals.bp}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">SpO2</span>
                    <span className="text-xs font-black font-mono text-teal-800">{p.vitals.spo2}</span>
                  </div>
                </div>

                {/* Critical Flags */}
                {p.criticalFlags && p.criticalFlags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {p.criticalFlags.map((flag, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-md flex items-center gap-1"
                      >
                        <AlertTriangle className="w-3 h-3 text-rose-600" />
                        {flag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Nursing Note Snapshot */}
                <div className="p-3 bg-teal-50/30 rounded-2xl border border-teal-100/60 mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-900">
                      Nursing Station Update:
                    </span>
                    <span className="text-[10px] text-gray-400">{p.primaryNurse}</span>
                  </div>
                  <p className="text-xs text-gray-700 italic line-clamp-2">
                    "{p.nursingNotes}"
                  </p>
                </div>

                {/* Latest Lab Summary */}
                <p className="text-[11px] text-gray-500 font-mono mb-4">
                  <span className="font-bold text-gray-700 font-sans">Lab Snapshot:</span>{' '}
                  {p.latestLabSummary}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenEMR(p)}
                  className="text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-3 py-1.5 rounded-xl transition-colors"
                >
                  Medical Records
                </button>

                <button
                  onClick={() => setSelectedPatientForRounds(p)}
                  className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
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
