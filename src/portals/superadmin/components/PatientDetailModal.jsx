import React from 'react';
import {
  X,
  User,
  Users2,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  BedDouble,
  Clock,
  ShieldAlert,
  Stethoscope,
  LogOut,
  Calendar
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

export const PatientDetailModal = () => {
  const {
    selectedPatientForDetail,
    setSelectedPatientForDetail,
    dischargePatient
  } = useHMS();

  if (!selectedPatientForDetail) return null;

  const p = selectedPatientForDetail;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl bg-teal-600 flex items-center justify-center font-bold text-white text-sm shrink-0">
              {p.gender === 'Female' ? '♀' : '♂'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">{p.name}</h3>
                <span className="font-mono text-[11px] text-teal-300 bg-teal-900/50 px-2 py-0.5 rounded border border-teal-700/50 shrink-0">
                  {p.mrn}
                </span>
              </div>
              <div className="text-[11px] sm:text-xs text-slate-300 flex flex-wrap items-center gap-1.5 sm:gap-2 mt-0.5">
                <span>{p.gender}</span>
                <span>·</span>
                <span>{p.age} yrs</span>
                <span>·</span>
                <span>{p.department}</span>
                <span>·</span>
                <span className="text-teal-400">Lunar Hospitals</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setSelectedPatientForDetail(null)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
          {/* Status & Key Flags */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">Admission Status</span>
                <span className="font-semibold text-slate-800">{p.status}</span>
              </div>
              <div className="hidden sm:block h-6 w-px bg-slate-200"></div>
              <div>
                <span className="text-slate-500 block text-[10px]">Admission Type</span>
                <span className="font-semibold text-slate-800">{p.admissionType}</span>
              </div>
              <div className="hidden sm:block h-6 w-px bg-slate-200"></div>
              <div>
                <span className="text-slate-500 block text-[10px]">Assigned Bed</span>
                <span className="font-semibold text-teal-700 font-mono">
                  {p.wardBed ? p.wardBed : 'OPD / No Bed Assigned'}
                </span>
              </div>
            </div>

            {p.status !== 'Discharged' && (
              <button
                onClick={() => {
                  dischargePatient(p.id);
                  setSelectedPatientForDetail(null);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors w-full sm:w-auto cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Discharge Patient
              </button>
            )}
          </div>

          {/* Accompanying Relative */}
          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                <Users2 className="w-4 h-4 text-teal-700" />
                Accompanying Relative / Attendant Person
              </span>
              <span className="text-[11px] font-semibold text-teal-700 bg-teal-100/80 px-2 py-0.5 rounded">
                Verified with Patient
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">Attendant Name</span>
                <span className="font-semibold text-slate-800">{p.relative?.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Relationship</span>
                <span className="font-semibold text-slate-800">{p.relative?.relationship}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Phone Number (+91)</span>
                <span className="font-semibold font-mono text-slate-800">{p.relative?.phone}</span>
              </div>
            </div>
          </div>

          {/* Blood Group & Medical Vitals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                  Blood Group
                </span>
                {p.bloodGroup ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Recorded
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                    Optional / Pending Lab Screen
                  </span>
                )}
              </div>
              <div className="text-lg font-bold text-slate-900 pt-1">
                {p.bloodGroup ? (
                  <span className="text-rose-600 font-mono">{p.bloodGroup}</span>
                ) : (
                  <span className="text-xs text-slate-400 font-normal italic">
                    Left optional at intake (Pending laboratory cross-match)
                  </span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                Attending Physician
              </span>
              <div className="text-xs font-bold text-slate-900 pt-1">
                {p.assignedDoctorName || 'Duty Resident Assigned'}
              </div>
              <div className="text-[11px] text-slate-500">{p.department}</div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              Contact & Residential Address (India)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Phone:</span>
                <span className="font-mono font-medium text-slate-800">{p.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Email:</span>
                <span className="font-medium text-slate-800">{p.email || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">DOB:</span>
                <span className="font-mono text-slate-800">{p.dob}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Registered:</span>
                <span className="text-slate-800">{p.registeredAt}</span>
              </div>
              <div className="sm:col-span-2 flex items-start gap-2 pt-1 border-t border-slate-200/60">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="text-slate-500">Address:</span>
                <span className="text-slate-800">{p.address}</span>
              </div>
            </div>
          </div>

          {/* Clinical Complaints & Allergies */}
          <div className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-slate-700 block mb-1">
                Chief Complaint / Presenting Clinical Illness
              </span>
              <p className="text-xs text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                {p.chiefComplaint}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                Allergies & Sensitivities
              </span>
              <p className="text-xs text-rose-900 bg-rose-50/60 p-2.5 rounded-lg border border-rose-200">
                {p.allergies || 'No known allergies documented'}
              </p>
            </div>

            {p.medicalNotes && (
              <div>
                <span className="text-xs font-semibold text-slate-700 block mb-1">
                  Clinical Admission & Progress Notes
                </span>
                <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200 leading-relaxed font-mono text-[11px]">
                  {p.medicalNotes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 shrink-0">
          <button
            onClick={() => setSelectedPatientForDetail(null)}
            className="w-full sm:w-auto px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-center"
          >
            Close Patient Record
          </button>
        </div>
      </div>
    </div>
  );
};
