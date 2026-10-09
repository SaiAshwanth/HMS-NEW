import React from 'react';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Shield,
  FileText,
  Activity,
  Heart,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export const AdminPatientDetailModal = () => {
  const { selectedPatient, setSelectedPatient } = useAdmin();

  if (!selectedPatient) return null;

  const fullName =
    selectedPatient.FirstName || selectedPatient.LastName
      ? `${selectedPatient.FirstName || ''} ${selectedPatient.LastName || ''}`.trim()
      : selectedPatient.name || 'Patient Record';

  const patientId = selectedPatient.PatientId || selectedPatient.UserId || selectedPatient.id || 'N/A';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs border border-teal-200">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded">
                Electronic Medical Dossier
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {fullName}
              </h3>
            </div>
          </div>

          <button
            onClick={() => setSelectedPatient(null)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {/* Identity Bar */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Patient ID</div>
              <div className="text-sm font-mono font-bold text-slate-900">#{patientId}</div>
            </div>
            {selectedPatient.Username && (
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Portal Username</div>
                <div className="text-xs font-semibold text-teal-700">@{selectedPatient.Username}</div>
              </div>
            )}
            {selectedPatient.UserId && (
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">User Account ID</div>
                <div className="text-xs font-mono text-slate-700">#{selectedPatient.UserId}</div>
              </div>
            )}
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Blood Group</div>
              {selectedPatient.BloodGroup ? (
                <span className="inline-block mt-0.5 font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs">
                  {selectedPatient.BloodGroup}
                </span>
              ) : (
                <span className="text-slate-400 italic">Unspecified</span>
              )}
            </div>
          </div>

          {/* Demographic & Contact Details */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider text-slate-400">
              Personal Demographics & Contact
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold">Gender</span>
                <div className="font-semibold text-slate-800">{selectedPatient.Gender || 'Unspecified'}</div>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold">Date of Birth</span>
                <div className="font-semibold text-slate-800 font-mono">{selectedPatient.DateOfBirth || 'Not Recorded'}</div>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold">Phone Contact</span>
                <div className="font-semibold text-slate-800 font-mono flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedPatient.Phone || 'N/A'}</span>
                </div>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold">Email Address</span>
                <div className="font-semibold text-slate-800 break-all flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{selectedPatient.Email || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Residential Address */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider text-slate-400">
              Residential Address
            </h4>
            <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div className="text-slate-700 leading-relaxed">
                {selectedPatient.Address || 'No primary residential address registered in file.'}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={() => setSelectedPatient(null)}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPatientDetailModal;
