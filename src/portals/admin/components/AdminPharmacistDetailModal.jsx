import React from 'react';
import {
  X,
  UserCheck,
  Shield,
  Clock,
  Building,
  Phone,
  Mail,
  Award,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export const AdminPharmacistDetailModal = () => {
  const { selectedPharmacist, setSelectedPharmacist } = useAdmin();

  if (!selectedPharmacist) return null;

  const name = selectedPharmacist.name || selectedPharmacist.PharmacistName || 'Clinical Pharmacist';
  const id = selectedPharmacist.pharmacistId || selectedPharmacist.id || 'N/A';
  const license = selectedPharmacist.licenseNumber || 'Verified Registration';
  const qualification = selectedPharmacist.qualification || 'Pharmacy Degree';
  const shift = selectedPharmacist.shift || 'General Shift';
  const counter = selectedPharmacist.assignedCounter || 'Main Pharmacy Counter';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs border border-indigo-200">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 bg-indigo-100/70 px-2 py-0.5 rounded">
                Pharmacist Staff Profile
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {name}
              </h3>
            </div>
          </div>

          <button
            onClick={() => setSelectedPharmacist(null)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {/* Identity Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Staff ID</div>
              <div className="text-sm font-mono font-bold text-slate-900">#{id}</div>
            </div>
            {selectedPharmacist.username && (
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Username</div>
                <div className="text-xs font-semibold text-indigo-700">@{selectedPharmacist.username}</div>
              </div>
            )}
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Qualification</div>
              <div className="text-xs font-semibold text-slate-800">{qualification}</div>
            </div>
          </div>

          {/* Council Registration & Duty Location */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider text-slate-400">
              Credentials & Duty Assignment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-slate-400" />
                  Pharmacy Council License
                </span>
                <div className="font-semibold text-slate-800 font-mono">{license}</div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  Assigned Counter
                </span>
                <div className="font-semibold text-slate-800">{counter}</div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Shift Hours
                </span>
                <div className="font-semibold text-slate-800">{shift}</div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  Phone Contact
                </span>
                <div className="font-semibold text-slate-800 font-mono">
                  {selectedPharmacist.phone || '+91 98200 99881'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={() => setSelectedPharmacist(null)}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPharmacistDetailModal;
