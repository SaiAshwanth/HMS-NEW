import React from 'react';
import { X, User, Users2, HeartPulse, ShieldAlert, Phone, Mail, MapPin } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

// Read-only view styled like the Register / Edit patient modals.
const Field = ({ label, children, className = '', bg = 'bg-slate-50' }) => (
  <div className={className}>
    <div className="block text-xs font-semibold text-slate-700 mb-1">{label}</div>
    <div className={`w-full px-3 py-2 text-xs ${bg} border border-slate-200 rounded-lg text-slate-900 font-medium min-h-[34px] flex items-center gap-1.5`}>
      {children || <span className="text-slate-400 italic font-normal">Not recorded</span>}
    </div>
  </div>
);

export const AdminPatientDetailModal = () => {
  const { selectedPatient: p, setSelectedPatient } = useAdmin();

  if (!p) return null;

  const close = () => setSelectedPatient(null);
  const dob = (p.DateOfBirth || '').slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">{p.name || 'Patient Record'}</h2>
              <p className="text-xs text-slate-300 font-mono">{p.mrn} · Patient #{p.PatientId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {/* Section 1: Patient Personal Details */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                1. Patient Personal Details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              <Field label="Full Name" className="sm:col-span-2">{p.name}</Field>
              <Field label="Gender">{p.gender !== 'Unspecified' && p.gender}</Field>
              <Field label="Date of Birth">
                {dob && <span className="font-mono">{dob} <span className="text-slate-500 font-sans">({p.age} yrs)</span></span>}
              </Field>
              <Field label="Contact Phone Number">
                {p.phone && <><Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /><span className="font-mono">{p.phone}</span></>}
              </Field>
              <Field label="Email Address">
                {p.email && <><Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /><span className="truncate">{p.email}</span></>}
              </Field>
              <Field label="Residential Address" className="sm:col-span-3">
                {p.address && <><MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /><span>{p.address}</span></>}
              </Field>
            </div>
          </div>

          {/* Section 2: Relative / Attendant */}
          <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-teal-200/60">
              <Users2 className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                2. Accompanying Relative / Attendant Details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Field label="Relative Person Name" bg="bg-white">{p.relative?.name}</Field>
              <Field label="Relationship to Patient" bg="bg-white">{p.relative?.name && p.relative?.relationship}</Field>
              <Field label="Relative Phone" bg="bg-white">
                {p.relative?.phone && <span className="font-mono">{p.relative.phone}</span>}
              </Field>
            </div>
          </div>

          {/* Section 3: Blood Group */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <HeartPulse className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">3. Blood Group</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-200/60">
                <div className="text-xs font-semibold text-slate-800 mb-1">Blood Group</div>
                {p.bloodGroup ? (
                  <span className="inline-block font-mono font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded border border-rose-200 text-sm">
                    {p.bloodGroup}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 italic">Optional / Not tested</span>
                )}
              </div>
            </div>
          </div>

          {/* Section 4: Patient Portal Login */}
          <div className="p-4 bg-slate-900/[0.03] rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-200">
              <ShieldAlert className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">4. Patient Portal Login</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Field label="Username" bg="bg-white">{p.username && <span className="text-teal-700">@{p.username}</span>}</Field>
              <Field label="User Account ID" bg="bg-white">{p.UserId && <span className="font-mono">#{p.UserId}</span>}</Field>
            </div>
            {!p.UserId && (
              <p className="text-[10px] text-slate-500 mt-2">Guest patient: no patient portal login.</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={close}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPatientDetailModal;
