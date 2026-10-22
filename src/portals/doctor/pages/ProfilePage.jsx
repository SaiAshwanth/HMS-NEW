
import React, { useState, useEffect } from 'react';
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
  Stethoscope,
  ChevronRight,
  Sparkles,
  Languages,
  Quote,
  Edit3,
} from 'lucide-react';

export const ProfilePage = () => {
  const {
    activeDoctor,
    fetchProfile,
    loadingProfile,
    profileError,
    updateDoctorProfile,
    availability,
    updateWeeklySlot,
    addPlannedLeave,
    removePlannedLeave,
    addToast,
    setActiveTab,
  } = useDoctorStore();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileData, setProfileData] = useState({
    ...activeDoctor,
    name: activeDoctor?.name || 'Doctor',
    email: activeDoctor?.email || '',
    avatar: activeDoctor?.avatar || '/assets/doctor-profile.png',
  });

  // Load live doctor profile from GET /doctor-profile on mount
  useEffect(() => {
    if (fetchProfile) {
      fetchProfile();
    }
  }, [fetchProfile]);

  useEffect(() => {
    if (activeDoctor) {
      setProfileData((prev) => ({
        ...prev,
        ...activeDoctor,
        name: activeDoctor.name || prev.name || 'Doctor',
        email: activeDoctor.email || prev.email || '',
        avatar: activeDoctor.avatar || prev.avatar || '/assets/doctor-profile.png',
      }));
    }
  }, [activeDoctor]);
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(false);

  // Leave Form state
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveStart, setLeaveStart] = useState('2026-10-12');
  const [leaveEnd, setLeaveEnd] = useState('2026-10-16');
  const [leaveReason, setLeaveReason] = useState('European Society of Cardiology Congress');
  const [coveringDoctor, setCoveringDoctor] = useState('Dr. Maya Rao (Neurology/CCU)');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (updateDoctorProfile) {
        await updateDoctorProfile(profileData);
      }
      setIsEditingProfile(false);
    } catch (err) {
      console.error('Doctor profile update error:', err);
    } finally {
      setIsSubmitting(false);
    }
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

  const getQualificationTheme = () => {
    return {
      card: 'bg-gradient-to-br from-white via-emerald-50/25 to-emerald-50/50 border-emerald-200/90 hover:border-emerald-400 hover:shadow-sm hover:-translate-y-0.5 text-slate-900',
      badge: 'bg-emerald-600 text-white shadow-2xs group-hover:bg-emerald-700',
      detail: 'text-emerald-800 bg-emerald-50/90 border border-emerald-200/60',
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

      {/* 1. Master Spotlight Doctor Dossier (Landing Page Model) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full bg-gradient-to-br from-teal-50/40 via-white to-emerald-50/20 border border-slate-200/90 rounded-3xl p-5 sm:p-7 lg:p-8 shadow-[0_20px_45px_-15px_rgba(13,148,136,0.12),0_2px_6px_rgba(0,0,0,0.03)] relative overflow-hidden group"
      >
        {/* Ambient Radial Glowing Flare */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-25 bg-teal-400" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-15 bg-emerald-300" />

        {/* Top Accent Gradient Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-500" />

        {isEditingProfile ? (
          /* ========================================================================= */
          /* EDIT MODE FORM                                                            */
          /* ========================================================================= */
          <form onSubmit={handleProfileSave} className="space-y-6 relative z-10 text-xs">
            {/* Header: Edit Mode Title + Action Buttons */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Edit Doctor Profile &amp; Clinical Credentials
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Update physician credentials, contact lines, clinic suite, and practice overview
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Saving Profile...' : 'Save Profile'}</span>
                </button>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Doctor Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Clinical Designation / Title *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.title}
                  onChange={(e) => setProfileData({ ...profileData, title: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Medical Registration Number *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.registrationNumber}
                  onChange={(e) => setProfileData({ ...profileData, registrationNumber: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-mono font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Gender *
                </label>
                <select
                  required
                  value={profileData.gender || 'Male'}
                  onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={profileData.experienceYears || 18}
                  onChange={(e) => setProfileData({ ...profileData, experienceYears: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-mono font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Direct Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-mono font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Official Email *
                </label>
                <input
                  type="email"
                  required
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Consultation Suite &amp; Location
                </label>
                <input
                  type="text"
                  value={profileData.roomNumber}
                  onChange={(e) => setProfileData({ ...profileData, roomNumber: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                  placeholder="e.g. OPD Suite 302, 3rd Floor, Heart & Vascular Specialist Tower"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Medical Qualifications &amp; Fellowships (comma separated)
                </label>
                <input
                  type="text"
                  value={profileData.qualifications?.join(', ')}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      qualifications: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Clinical Bio &amp; Practice Summary
                </label>
                <textarea
                  rows={3}
                  value={profileData.bio}
                  onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none leading-relaxed"
                />
              </div>
            </div>
          </form>
        ) : (
          /* ========================================================================= */
          /* LANDING PAGE MASTER SPOTLIGHT MODEL (VIEW MODE)                           */
          /* ========================================================================= */
          /* LANDING PAGE MASTER SPOTLIGHT MODEL (VIEW MODE)                           */
          /* ========================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start relative z-10">

            {/* --------------------------------------------------------------------- */}
            {/* LEFT COLUMN: PHYSICIAN PORTRAIT CARD (COMPACT SIZED)                  */}
            {/* --------------------------------------------------------------------- */}
            <div className="lg:col-span-3 flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden self-start max-w-[240px] w-full mx-auto lg:mx-0">
              {/* Portrait Box */}
              <div className="relative w-full h-56 sm:h-64 lg:h-60 overflow-hidden bg-slate-100 group">
                <img
                  src={profileData.avatar && !profileData.avatar.includes('unsplash') ? profileData.avatar : '/assets/doctor-profile.png'}
                  alt={profileData.name}
                  onError={(e) => {
                    e.currentTarget.src = '/assets/doctor-profile.png';
                  }}
                  className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-500 ease-out"
                />
              </div>
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* RIGHT COLUMN: COMPREHENSIVE CLINICAL DOSSIER                          */}
            {/* --------------------------------------------------------------------- */}
            <div className="lg:col-span-9 space-y-3.5">
              {/* Header Badges & Action */}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 pb-2.5 border-b border-slate-200/80">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-300/80 text-[10px] font-mono font-bold shadow-2xs uppercase tracking-wider shrink-0">
                    <Award className="w-3 h-3 text-amber-600" />
                    <span>Chief of Cardiology</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-900 border border-teal-200 text-[10px] font-bold uppercase tracking-wider shadow-2xs shrink-0">
                    <ShieldCheck className="w-3 h-3 text-teal-700" />
                    <span>Verified Senior Consultant</span>
                  </span>

                  <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-500 shrink-0" title="Medical Council of India Registration">
                    Govt Reg: {profileData.registrationNumber}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingProfile(true)}
                  className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 shadow-2xs hover:shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 ml-auto"
                >
                  <Edit3 className="w-3.5 h-3.5 text-teal-700" />
                  <span>Edit Doctor Information</span>
                </button>
              </div>

              {/* Doctor Name, Title, Plain-Language Subtitle & Contacts */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-sans">
                    {profileData.name}
                  </h2>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    18+ Years Experience
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-bold text-teal-800 font-mono">
                  {profileData.title}
                </p>

                <p className="text-[11.5px] text-slate-600 font-medium">
                  Specialist in opening blocked heart arteries (Angioplasty &amp; Stents) and gentle, non-surgical valve replacements (TAVI).
                </p>

                {/* Direct Action Contacts */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${profileData.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/90 hover:border-teal-300 text-xs font-semibold transition-all group shadow-2xs"
                    title="Direct Mobile Hotline for Consultations"
                  >
                    <Phone className="w-3.5 h-3.5 text-teal-600 group-hover:scale-110 transition-transform" />
                    <span className="font-mono">{profileData.phone}</span>
                  </a>

                  <a
                    href={`mailto:${profileData.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/90 hover:border-teal-300 text-xs font-semibold transition-all group shadow-2xs"
                    title="Official Physician Email"
                  >
                    <Mail className="w-3.5 h-3.5 text-teal-600 group-hover:scale-110 transition-transform" />
                    <span>{profileData.email}</span>
                  </a>
                </div>
              </div>

              {/* Qualifications Strip: Balanced 4-Card Grid */}
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-center justify-between text-xs pb-0.5">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-700">
                    Medical Qualifications &amp; Board Fellowships
                  </span>
                  <span className="font-mono text-[10px] text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/80 font-bold">
                    4 Verified Credentials
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {profileData.qualifications?.map((q, i) => {
                    const { degree, details } = parseQualification(q);
                    const theme = getQualificationTheme(degree);
                    return (
                      <div
                        key={i}
                        className={`p-2.5 sm:p-3 rounded-xl border shadow-2xs flex items-center justify-between gap-2 transition-all duration-200 group cursor-default ${theme.card}`}
                      >
                        <span className={`px-2 py-0.5 rounded-lg font-black text-[10.5px] tracking-tight transition-colors ${theme.badge}`}>
                          {degree}
                        </span>
                        {details && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md truncate max-w-[130px] ${theme.detail}`}>
                            {details}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* OPD Suite & Languages Information Bar (No Truncation) */}
              <div className="p-3 bg-white/90 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Doctor Timings */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/80 text-teal-700 flex items-center justify-center shrink-0 shadow-2xs">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200/90 text-teal-800 text-[10px] font-black uppercase tracking-wider shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                      Doctor Timings
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 block font-sans">
                      Mon – Sat, 9:00 AM – 6:00 PM
                    </span>
                  </div>
                </div>

                {/* Vertical Divider on sm+ */}
                <div className="hidden sm:block h-8 w-px bg-slate-200/80" />

                {/* Languages Spoken */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200/90 text-teal-800 text-[10px] font-black uppercase tracking-wider shadow-2xs">
                    <Languages className="w-3.5 h-3.5 text-teal-700" />
                    Languages
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {profileData.languages?.map((lang, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[10.5px] font-bold text-slate-800 shadow-2xs"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              </div>



              {/* Editorial Clinical Philosophy Quote */}
              <blockquote className="relative p-3.5 rounded-2xl bg-white/90 border-l-4 border-teal-600 border border-slate-200/90 shadow-2xs text-xs sm:text-[13px] text-slate-700 leading-relaxed font-medium">
                <Quote className="w-6 h-6 text-teal-600/10 absolute right-3 top-2.5 pointer-events-none" />
                <p className="italic relative z-10 leading-relaxed">
                  "{profileData.bio}"
                </p>
                <div className="mt-1.5 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-teal-800 font-semibold">
                  <span>Patient-First Philosophy: Minimally Invasive Cardiac Care</span>
                  <span className="font-mono text-slate-400">AIIMS Fellow · 2008–Present</span>
                </div>
              </blockquote>

            </div>
          </div>
        )}
      </motion.div>

      {/* Planned Leaves & Emergency Cover */}
      <div className="w-full">
        {/* Planned Leaves & Emergency Cover */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4 relative overflow-hidden"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-amber-50/80 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0 shadow-2xs">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">
                Planned Leaves &amp; Emergency Cover
              </h3>
            </div>

            <div className="mb-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsLeaveModalOpen(true)}
                className="px-4 py-1.5 bg-amber-50/60 hover:bg-amber-100/70 text-amber-900 text-xs font-bold rounded-full border border-amber-200/90 inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Planned Leave</span>
              </motion.button>
            </div>

            <div className="border-t border-gray-100/80 pt-3">
              {(!availability.plannedLeaves || availability.plannedLeaves.length === 0) ? (
                <div className="p-4 text-center text-xs text-gray-400 italic bg-amber-50/20 rounded-2xl border border-dashed border-amber-200/50">
                  No planned leaves or emergency cover scheduled. Click "+ Add Planned Leave" to schedule.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availability.plannedLeaves.map((leave) => (
                    <div
                      key={leave.id}
                      className="p-3.5 bg-amber-50/35 hover:bg-amber-50/65 rounded-2xl border border-amber-200/80 flex items-center justify-between text-xs gap-3 transition-all shadow-2xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                          <p className="font-bold text-gray-900 truncate text-xs leading-snug">
                            {leave.reason}
                          </p>
                        </div>
                        <p className="text-[11px] text-amber-950 font-normal leading-relaxed pl-4">
                          Dates: <span className="font-semibold text-amber-900">{leave.startDate} to {leave.endDate}</span> • Covering Consultant:{' '}
                          <span className="font-bold text-amber-950">{leave.coveringDoctor}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePlannedLeave(leave.id);
                        }}
                        className="p-2 text-gray-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors shrink-0 cursor-pointer ml-2"
                        title="Remove leave"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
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
