import React, { useState } from 'react';
import {
  X,
  Stethoscope,
  Award,
  Calendar,
  Clock,
  DollarSign,
  Shield,
  Building,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DoctorAvailabilityModal } from '../../../components/doctors/DoctorAvailabilityModal';

export const AdminDoctorDetailModal = () => {
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const { selectedDoctor, setSelectedDoctor, formatINR } = useAdmin();

  if (!selectedDoctor) return null;

  const docName =
    selectedDoctor.DoctorName ||
    selectedDoctor.doctorName ||
    selectedDoctor.name ||
    (selectedDoctor.FirstName ? `${selectedDoctor.FirstName} ${selectedDoctor.LastName || ''}`.trim() : null) ||
    'Specialist Physician';
  const specialty =
    selectedDoctor.Specialization ||
    selectedDoctor.specialization ||
    selectedDoctor.specialty ||
    selectedDoctor.Specialty ||
    'General Medicine';
  const fee = selectedDoctor.Fee ?? selectedDoctor.fee ?? selectedDoctor.consultationFee ?? 0;
  const exp =
    selectedDoctor.ExperienceYears ??
    selectedDoctor.experienceYears ??
    selectedDoctor.yearsOfExperience ??
    selectedDoctor.experience ??
    0;
  const hasDoctorId = Boolean(selectedDoctor.DoctorId || selectedDoctor.doctorId);
  const activeDoctorId = selectedDoctor.DoctorId || selectedDoctor.doctorId;
  const activeUserId = selectedDoctor.userId || selectedDoctor.UserId;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${
              hasDoctorId ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              <Stethoscope className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded">
                Clinical Faculty Profile
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {docName}
              </h3>
            </div>
          </div>

          <button
            onClick={() => setSelectedDoctor(null)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {/* Identity & Tariff Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Physician ID</div>
              {hasDoctorId ? (
                <div className="text-sm font-mono font-bold text-slate-900">
                  Doctor ID #{activeDoctorId}
                  {activeUserId && <span className="text-[10px] text-slate-400 block font-normal">User #{activeUserId}</span>}
                </div>
              ) : (
                <div className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block mt-0.5">
                  No Profile {activeUserId && `(User #${activeUserId})`}
                </div>
              )}
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Specialty</div>
              <div className="text-xs font-semibold text-teal-700">{specialty}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Consultation Tariff</div>
              <div className="text-sm font-mono font-bold text-teal-800">{formatINR(fee)}</div>
            </div>
          </div>

          {/* Schedule & Clinical Experience */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider text-slate-400">
                Clinical Experience & Shift Rotations
              </h4>
              <button
                type="button"
                onClick={() => setIsAvailabilityOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                <span>Live Availability Schedule</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-slate-400" />
                  Years Experience
                </span>
                <div className="font-semibold text-slate-800">{exp} Years Registered Practice</div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  OPD Working Days
                </span>
                <div className="font-semibold text-slate-800">{selectedDoctor.WorkingDays || 'Full Week (Mon - Sat)'}</div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1 sm:col-span-2">
                <span className="text-slate-400 text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Duty Timings & Shift Hours
                </span>
                <div className="font-semibold text-slate-800 font-mono">
                  {selectedDoctor.ShiftTiming || '09:00 AM - 05:00 PM (Standard OPD Rotation)'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
          <button
            type="button"
            onClick={() => setIsAvailabilityOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-teal-600" />
            <span>Manage Availability Slots</span>
          </button>
          <button
            onClick={() => setSelectedDoctor(null)}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Close Profile
          </button>
        </div>
      </div>

      {/* Doctor Availability Slots Modal */}
      <DoctorAvailabilityModal
        isOpen={isAvailabilityOpen}
        onClose={() => setIsAvailabilityOpen(false)}
        doctor={selectedDoctor}
      />
    </div>
  );
};

export default AdminDoctorDetailModal;
