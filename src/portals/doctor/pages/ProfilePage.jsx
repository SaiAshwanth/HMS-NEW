import React, { useState } from 'react';
import { useDoctorStore } from '../stores/useDoctorStore';
import {
  UserCheck,
  Calendar,
  Clock,
  Award,
  BookOpen,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Check,
  Plus,
  Trash2,
  Save,
  Building2,
  Stethoscope,
} from 'lucide-react';

export const ProfilePage = () => {
  const {
    activeDoctor,
    availability,
    updateWeeklySlot,
    addPlannedLeave,
    removePlannedLeave,
    addToast,
  } = useDoctorStore();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({ ...activeDoctor });

  // Leave Form state
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveStart, setLeaveStart] = useState('2026-10-12');
  const [leaveEnd, setLeaveEnd] = useState('2026-10-16');
  const [leaveReason, setLeaveReason] = useState('European Society of Cardiology Congress');
  const [coveringDoctor, setCoveringDoctor] = useState('Dr. Maya Rao (Neurology/CCU)');

  const handleProfileSave = (e) => {
    e.preventDefault();
    setIsEditingProfile(false);
    addToast('Doctor profile and clinical credentials updated.', 'success');
  };

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    addPlannedLeave({
      startDate: leaveStart,
      endDate: leaveEnd,
      reason: leaveReason,
      coveringDoctor,
    });
    setIsLeaveModalOpen(false);
  };

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Doctor Profile & Clinical Availability
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Credentials, hospital registrations, OPD consultation rosters, catheterization lab blocks, and leave coverage
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Doctor Profile Card (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-5">
            {/* Header & Avatar */}
            <div className="flex items-start gap-4">
              <img
                src={profileData.avatar}
                alt={profileData.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-teal-500/30 shadow-md"
              />
              <div className="min-w-0 flex-1">
                <div className="inline-block px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold uppercase tracking-wider mb-1">
                  Verified Consultant
                </div>
                <h2 className="text-base font-black text-gray-900 truncate">
                  {profileData.name}
                </h2>
                <p className="text-xs font-semibold text-teal-700 truncate">
                  {profileData.title}
                </p>
                <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                  {profileData.registrationNumber}
                </p>
              </div>
            </div>

            {/* Profile Form / View */}
            <form onSubmit={handleProfileSave} className="space-y-4 pt-2 border-t border-gray-100 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                  OPD Clinic Suite
                </label>
                {isEditingProfile ? (
                  <input
                    type="text"
                    value={profileData.roomNumber}
                    onChange={(e) =>
                      setProfileData({ ...profileData, roomNumber: e.target.value })
                    }
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-xl"
                  />
                ) : (
                  <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-teal-700" />
                    {profileData.roomNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                  Qualifications
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {profileData.qualifications?.map((q, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-gray-100 rounded-lg text-gray-700 font-semibold text-[11px]"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                  Languages Spoken
                </label>
                <p className="font-semibold text-gray-800">
                  {profileData.languages?.join(', ')}
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                  Clinical Bio
                </label>
                {isEditingProfile ? (
                  <textarea
                    rows={3}
                    value={profileData.bio}
                    onChange={(e) =>
                      setProfileData({ ...profileData, bio: e.target.value })
                    }
                    className="w-full p-2.5 border border-gray-200 rounded-xl leading-relaxed"
                  />
                ) : (
                  <p className="text-gray-600 leading-relaxed italic">
                    "{profileData.bio}"
                  </p>
                )}
              </div>

              <div className="pt-2">
                {isEditingProfile ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="flex-1 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs"
                    >
                      Save Profile
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className="w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-800 font-bold rounded-xl border border-gray-200 transition-colors"
                  >
                    Edit Doctor Information
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Weekly Availability & Planned Leaves (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Weekly Consultation Roster */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-700" />
                <span>Weekly Outpatient Consultation Slots</span>
              </h3>
              <span className="text-xs text-gray-500 font-mono">
                {availability.slotDurationMinutes} mins / slot
              </span>
            </div>

            <div className="space-y-2.5">
              {daysOfWeek.map((day) => {
                const slot = availability.weeklySlots[day] || {
                  enabled: false,
                  morning: 'Off',
                  evening: 'Off',
                };
                return (
                  <div
                    key={day}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between text-xs ${
                      slot.enabled
                        ? 'bg-[#fafcfb] border-gray-200'
                        : 'bg-gray-50/50 border-gray-100 opacity-60'
                    }`}
                  >
                    <div className="w-16 font-extrabold text-gray-900 font-mono">
                      {day}
                    </div>

                    <div className="flex-1 grid grid-cols-2 gap-2 text-gray-700">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold block uppercase">
                          Morning OPD
                        </span>
                        <span className="font-semibold">{slot.morning}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold block uppercase">
                          Evening OPD
                        </span>
                        <span className="font-semibold">{slot.evening}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateWeeklySlot(day, { enabled: !slot.enabled })
                      }
                      className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                        slot.enabled
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                      }`}
                    >
                      {slot.enabled ? 'Active' : 'Off'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Surgeries & Cath Lab Blocks */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-3">
            <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-purple-700" />
              <span>Dedicated Cath Lab & Procedure Suites</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availability.surgeriesSchedule?.map((s, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-purple-50/40 rounded-2xl border border-purple-100 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-purple-900">
                    <span>{s.day}</span>
                    <span className="font-mono text-[11px]">{s.time}</span>
                  </div>
                  <p className="font-bold text-gray-900">{s.procedure}</p>
                  <p className="text-[11px] text-gray-500">{s.ot}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Planned Leaves & Conference Coverage */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-700" />
                <span>Planned Leaves & Emergency Cover</span>
              </h3>
              <button
                onClick={() => setIsLeaveModalOpen(true)}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold rounded-xl border border-amber-200 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Planned Leave</span>
              </button>
            </div>

            <div className="space-y-2">
              {availability.plannedLeaves?.map((leave) => (
                <div
                  key={leave.id}
                  className="p-3.5 bg-amber-50/30 rounded-2xl border border-amber-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-gray-900">
                      <span>{leave.reason}</span>
                    </div>
                    <p className="text-[11px] text-amber-900 font-medium mt-0.5">
                      Dates: {leave.startDate} to {leave.endDate} • Covering Consultant:{' '}
                      <span className="font-bold">{leave.coveringDoctor}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => removePlannedLeave(leave.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Leave Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsLeaveModalOpen(false)}
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 z-10 border border-gray-100">
            <h3 className="text-base font-extrabold text-gray-900 mb-1">
              Schedule Planned Leave / Conference
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Block OPD slots automatically and assign designated attending physician for emergency rounds.
            </p>

            <form onSubmit={handleLeaveSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveStart}
                    onChange={(e) => setLeaveStart(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveEnd}
                    onChange={(e) => setLeaveEnd(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Reason / Event *
                </label>
                <input
                  type="text"
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="e.g. Cardiology Conference, Annual Leave..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Designated Covering Consultant *
                </label>
                <select
                  value={coveringDoctor}
                  onChange={(e) => setCoveringDoctor(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl font-medium"
                >
                  <option value="Dr. Maya Rao (Neurology/CCU)">Dr. Maya Rao (Neurology / CCU)</option>
                  <option value="Dr. Kabir Anand (Orthopaedics/Emergency)">Dr. Kabir Anand (Surgical Cover)</option>
                  <option value="Dr. Rohan Kapoor (Gastroenterology)">Dr. Rohan Kapoor (Internal Medicine)</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsLeaveModalOpen(false)}
                  className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xl shadow-xs"
                >
                  Confirm Leave Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
