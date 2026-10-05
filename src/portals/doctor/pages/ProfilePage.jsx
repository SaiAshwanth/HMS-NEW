
import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
  CalendarDays,
  ChevronRight,
  Sparkles,
  Languages,
  Quote,
} from 'lucide-react';
import { SchedulePage } from './SchedulePage';

export const ProfilePage = () => {
  const {
    activeDoctor,
    updateDoctorProfile,
    availability,
    updateWeeklySlot,
    addPlannedLeave,
    removePlannedLeave,
    addToast,
    setActiveTab,
  } = useDoctorStore();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({ ...activeDoctor });
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(false);

  // Leave Form state
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveStart, setLeaveStart] = useState('2026-10-12');
  const [leaveEnd, setLeaveEnd] = useState('2026-10-16');
  const [leaveReason, setLeaveReason] = useState('European Society of Cardiology Congress');
  const [coveringDoctor, setCoveringDoctor] = useState('Dr. Maya Rao (Neurology/CCU)');

  const handleProfileSave = (e) => {
    e.preventDefault();
    setIsEditingProfile(false);
    if (updateDoctorProfile) {
      updateDoctorProfile(profileData);
    }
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

  const parseQualification = (q) => {
    const match = q.match(/^([A-Za-z0-9\s/]+?)\s*\((.+)\)$/);
    if (match) {
      return { degree: match[1].trim(), details: match[2].trim() };
    }
    return { degree: q.trim(), details: '' };
  };

  const getQualificationTheme = (degree) => {
    const d = degree.toUpperCase();
    if (d.includes('MBBS')) {
      return {
        card: 'bg-gradient-to-r from-sky-50/90 via-white to-sky-50/40 border-sky-200/90 text-sky-950',
        badge: 'bg-sky-600 text-white shadow-2xs',
        detail: 'text-sky-800',
      };
    }
    if (d.includes('MD')) {
      return {
        card: 'bg-gradient-to-r from-teal-50/90 via-white to-teal-50/40 border-teal-200/90 text-teal-950',
        badge: 'bg-teal-700 text-white shadow-2xs',
        detail: 'text-teal-800',
      };
    }
    if (d.includes('DM')) {
      return {
        card: 'bg-gradient-to-r from-purple-50/90 via-white to-purple-50/40 border-purple-200/90 text-purple-950',
        badge: 'bg-purple-700 text-white shadow-2xs',
        detail: 'text-purple-800',
      };
    }
    if (d.includes('FACC') || d.includes('FELLOW')) {
      return {
        card: 'bg-gradient-to-r from-amber-50/90 via-white to-amber-50/40 border-amber-200/90 text-amber-950',
        badge: 'bg-amber-600 text-white shadow-2xs',
        detail: 'text-amber-900',
      };
    }
    return {
      card: 'bg-gradient-to-r from-slate-50/90 via-white to-slate-50/40 border-slate-200 text-slate-900',
      badge: 'bg-slate-700 text-white shadow-2xs',
      detail: 'text-slate-700',
    };
  };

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

      {/* 1. Doctor Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
        <form onSubmit={handleProfileSave} className="space-y-6 text-xs">
          {/* Top Row: Doctor Identity & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
            <div className="flex items-start sm:items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={profileData.avatar}
                  alt={profileData.name}
                  className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl object-cover border-2 border-teal-500/30 shadow-md"
                />
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-2xs" />
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold uppercase tracking-wider mb-1.5 shadow-2xs">
                  <ShieldCheck className="w-3 h-3 text-teal-700" />
                  <span>Verified Senior Consultant</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                  {profileData.name}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-teal-700 mt-0.5">
                  {profileData.title}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-[11px] text-gray-500">
                  <span className="font-mono bg-gray-50 px-2 py-0.5 rounded-md border border-gray-200/80">
                    Reg: {profileData.registrationNumber}
                  </span>
                  <span>•</span>
                  <span className="font-semibold text-gray-600">Cardiology &amp; Cardiac Sciences</span>
                  <span>•</span>
                  <span className="font-semibold text-emerald-800">18+ Yrs Experience</span>
                </div>

                {/* Doctor Direct Contact Badges: Phone & Email */}
                {isEditingProfile ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <input
                        type="tel"
                        value={profileData.phone || ''}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder="+91 Phone Number"
                        className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600 font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <input
                        type="email"
                        value={profileData.email || ''}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        placeholder="doctor@hospital.com"
                        className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <a
                      href={`tel:${profileData.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/80 hover:border-teal-300 text-xs font-semibold transition-all group shadow-2xs"
                      title="Call Direct Phone"
                    >
                      <Phone className="w-3.5 h-3.5 text-teal-600 group-hover:scale-110 transition-transform" />
                      <span className="font-mono">{profileData.phone}</span>
                    </a>

                    <a
                      href={`mailto:${profileData.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/80 hover:border-teal-300 text-xs font-semibold transition-all group shadow-2xs"
                      title="Send Email"
                    >
                      <Mail className="w-3.5 h-3.5 text-teal-600 group-hover:scale-110 transition-transform" />
                      <span>{profileData.email}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              {isEditingProfile ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(true)}
                  className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-800 text-xs font-bold rounded-xl border border-gray-200 transition-colors cursor-pointer shadow-2xs"
                >
                  Edit Doctor Information
                </button>
              )}
            </div>
          </div>

          {/* Key Clinical Highlights: OPD Clinic Suite & Languages Spoken */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* OPD Clinic Suite Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50/90 via-sky-50/30 to-blue-50/20 border border-sky-100/80 shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-sky-600/10 border border-sky-200/60 flex items-center justify-center text-sky-700 shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block leading-tight">
                      OPD Clinic Suite
                    </span>
                    <span className="text-[11px] font-semibold text-sky-900">
                      Outpatient Consultation Room
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active Suite
                </span>
              </div>

              {isEditingProfile ? (
                <input
                  type="text"
                  value={profileData.roomNumber}
                  onChange={(e) =>
                    setProfileData({ ...profileData, roomNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-sky-200 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                />
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sky-200/80 text-sky-950 font-black text-xs shadow-2xs">
                    <MapPin className="w-3.5 h-3.5 text-sky-600" />
                    <span>OPD Suite 302</span>
                  </div>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-sky-100/70 border border-sky-200 text-sky-900 font-extrabold text-xs shadow-2xs">
                    3rd Floor
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium px-1">
                    Heart &amp; Vascular Specialist Tower
                  </span>
                </div>
              )}
            </div>

            {/* Languages Spoken Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50/90 via-teal-50/30 to-emerald-50/20 border border-teal-100/80 shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-600/10 border border-teal-200/60 flex items-center justify-center text-teal-800 shrink-0">
                    <Languages className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block leading-tight">
                      Languages Spoken
                    </span>
                    <span className="text-[11px] font-semibold text-teal-900">
                      Multilingual Clinical Fluency
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-teal-800/80 uppercase tracking-wider bg-teal-50/80 px-2 py-0.5 rounded-md border border-teal-200/60">
                  3 Fluent
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {/* Telugu */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-teal-200 text-teal-900 font-black text-xs shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-teal-500 shadow-xs" />
                  <span>Telugu</span>
                </div>
                {/* English */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-950 font-black text-xs shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-xs" />
                  <span>English</span>
                </div>
                {/* Hindi */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-amber-950 font-black text-xs shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shadow-xs" />
                  <span>Hindi</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lower Section: Qualifications & Bio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-gray-100">
            {/* Qualifications & Fellowships with Decent Highlights for MBBS, MD, DM, FACC */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/10 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block leading-tight">
                      Qualifications &amp; Fellowships
                    </span>
                    <span className="text-[11px] font-semibold text-slate-700">
                      Medical Degrees &amp; International Board Fellowships
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-amber-800/90 uppercase tracking-wider bg-amber-50/80 px-2.5 py-0.5 rounded-full border border-amber-200/70">
                  {profileData.qualifications?.length || 4} Certified
                </span>
              </div>

              {isEditingProfile ? (
                <input
                  type="text"
                  value={profileData.qualifications?.join(', ')}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      qualifications: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                  placeholder="e.g. MBBS (AIIMS New Delhi), MD (Internal Medicine)..."
                />
              ) : (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {profileData.qualifications?.map((q, i) => {
                    const { degree, details } = parseQualification(q);
                    const theme = getQualificationTheme(degree);
                    return (
                      <div
                        key={i}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border shadow-2xs hover:shadow-xs transition-all ${theme.card}`}
                      >
                        <span className={`px-2 py-0.5 rounded-lg font-black text-[11px] tracking-tight ${theme.badge}`}>
                          {degree}
                        </span>
                        {details && (
                          <span className={`font-bold text-xs ${theme.detail}`}>
                            {details}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Clinical Bio & Practice Summary */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-700 to-emerald-600 border border-teal-600/30 flex items-center justify-center text-white shadow-xs shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-800/80 block leading-tight">
                      Clinical Bio &amp; Practice Summary
                    </span>
                    <span className="text-[11px] font-bold text-gray-900">
                      Interventional Cardiology Leadership
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/80 shadow-2xs">
                  <Sparkles className="w-3 h-3 text-teal-600" />
                  <span>Clinical Lead</span>
                </span>
              </div>

              {isEditingProfile ? (
                <textarea
                  rows={4}
                  value={profileData.bio}
                  onChange={(e) =>
                    setProfileData({ ...profileData, bio: e.target.value })
                  }
                  className="w-full p-3 border-2 border-teal-300 rounded-2xl leading-relaxed text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:outline-none shadow-xs"
                />
              ) : (
                <div className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-50/80 via-emerald-50/40 to-white border-2 border-teal-200/90 shadow-[0_2px_14px_rgba(13,148,136,0.08)] overflow-hidden">
                  <Quote className="w-14 h-14 text-teal-600/10 absolute right-2 top-2 pointer-events-none stroke-[1.5]" />

                  <div className="relative z-10 space-y-3">
                    <p className="text-xs sm:text-[13px] text-gray-800 leading-relaxed font-medium">
                      “Pioneered{' '}
                      <span className="font-extrabold text-teal-950 bg-teal-100/70 px-1.5 py-0.5 rounded-md border border-teal-200/80">
                        complex robotic angioplasties
                      </span>{' '}
                      and{' '}
                      <span className="font-extrabold text-teal-950 bg-teal-100/70 px-1.5 py-0.5 rounded-md border border-teal-200/80">
                        minimally invasive TAVI valve repairs
                      </span>{' '}
                      with over{' '}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-teal-700 text-white font-black text-xs shadow-2xs">
                        4,500+
                      </span>{' '}
                      successful interventional procedures across{' '}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-700 text-white font-black text-xs shadow-2xs">
                        18 Years
                      </span>{' '}
                      of clinical leadership.”
                    </p>

                    {/* Highlighted Clinical Metrics */}
                    <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-teal-200/60">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-teal-300/80 text-teal-950 font-black text-[11px] shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-teal-600" />
                        <span>4,500+ Interventions</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-emerald-300/80 text-emerald-950 font-black text-[11px] shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        <span>18+ Yrs Practice</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-sky-300/80 text-sky-950 font-black text-[11px] shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-sky-600" />
                        <span>TAVI &amp; Robotic PCI</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* 2. "This Two Boards" — Dedicated Cath Lab Suites & Planned Leaves (Directly Below Doctor Profile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Dedicated Cath Lab & Procedure Suites */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-50/80 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0 shadow-2xs">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">
                Dedicated Cath Lab &amp; Procedure Suites
              </h3>
            </div>

            <div className="space-y-3">
              {availability.surgeriesSchedule?.map((s, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-purple-50/20 hover:bg-purple-50/40 rounded-2xl border border-purple-100/80 space-y-1.5 text-xs transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-purple-900 text-xs">{s.day}</span>
                    <span className="font-semibold text-[11px] text-purple-900 bg-white px-2.5 py-1 rounded-xl border border-purple-200/60 shadow-2xs">
                      {s.time}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 text-xs">{s.procedure}</p>
                  <p className="text-[11px] text-gray-400 font-medium">{s.ot}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Planned Leaves & Emergency Cover */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-amber-50/80 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0 shadow-2xs">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">
                Planned Leaves &amp; Emergency Cover
              </h3>
            </div>

            <div className="mb-3">
              <button
                type="button"
                onClick={() => setIsLeaveModalOpen(true)}
                className="px-4 py-1.5 bg-amber-50/60 hover:bg-amber-100/70 text-amber-900 text-xs font-bold rounded-full border border-amber-200/90 inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Planned Leave</span>
              </button>
            </div>

            <div className="border-t border-gray-100/80 pt-3">
              <div className="space-y-3">
                {availability.plannedLeaves?.map((leave) => (
                  <div
                    key={leave.id}
                    className="p-4 bg-amber-50/25 hover:bg-amber-50/50 rounded-2xl border border-amber-200/70 flex items-center justify-between text-xs gap-3 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-900 truncate text-xs leading-snug">
                        {leave.reason}
                      </p>
                      <p className="text-[11px] text-amber-950 font-normal mt-1 leading-relaxed">
                        Dates: {leave.startDate} to {leave.endDate} • Covering Consultant:{' '}
                        <span className="font-bold text-amber-900">{leave.coveringDoctor}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePlannedLeave(leave.id)}
                      className="p-2 text-gray-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                      title="Remove leave"
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 3. Clinical Consultation Calendar & Schedule (Below These Two Boards) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
          <div>
            <h3 className="text-base font-black text-gray-900 flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-700 text-white shadow-xs">
                <CalendarDays className="w-4 h-4" />
              </div>
              <span>Clinical Consultation Calendar & Schedule</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Live interactive workstation for outpatient appointments, surgeries, rounds, and CME blocks
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 text-blue-700 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
              </span>
              <span className="text-[11px] font-bold tracking-tight">Live Telemetry Sync</span>
            </div>
          </div>
        </div>

        <SchedulePage
          embedded={true}
          isFullWidth={true}
        />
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
