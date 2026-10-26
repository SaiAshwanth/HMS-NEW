import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { to24Hour, to12Hour } from '../services/doctorService';
import {
  UserCheck,
  Calendar,
  Clock,
  Award,
  Phone,
  Mail,
  ShieldCheck,
  Check,
  Plus,
  Trash2,
  Save,
  Stethoscope,
  Edit3,
  AlertCircle,
  DollarSign,
  MapPin,
  Sparkles,
  Activity,
  Layers,
  User,
  CheckCircle2,
} from 'lucide-react';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ProfilePage = () => {
  const {
    activeDoctor,
    updateDoctorProfile,
    fetchProfile,
    isLoadingProfile,
    isUpdatingProfile,
    availability,
    addPlannedLeave,
    removePlannedLeave,
    addToast,
    doctorStatus,
    setDoctorStatus,
  } = useDoctorStore();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Leave Form state
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveStart, setLeaveStart] = useState('2026-10-12');
  const [leaveEnd, setLeaveEnd] = useState('2026-10-16');
  const [leaveReason, setLeaveReason] = useState('European Society of Cardiology Congress');
  const [coveringDoctor, setCoveringDoctor] = useState('Dr. Maya Rao (Neurology/CCU)');

  // Form State containing all 15 doctor fields matching the API contract
  const [profileData, setProfileData] = useState({
    firstName: 'Radhakrishnan',
    lastName: 'K',
    gender: 'Male',
    specialization: 'Cardiology',
    yearsOfExperience: 10,
    qualificationDegree: 'MBBS, MD (Medicine), DM (Cardiology)',
    phone: '9876543210',
    email: 'radha.k@lunarhospitals.in',
    consultationFee: 1000,
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    opdStartTime: '09:00',
    opdEndTime: '14:00',
    opdCabin: 'OPD Suite 201',
    dutyStatus: 'On Duty',
    registrationNumber: 'KMC/84210/2014',
    avatar: '/assets/doctor-profile.png',
  });

  // Pull latest profile from GET /doctor-profile on mount
  useEffect(() => {
    if (fetchProfile) {
      fetchProfile();
    }
  }, [fetchProfile]);

  // Synchronize state when activeDoctor updates
  useEffect(() => {
    if (activeDoctor) {
      const fullName = (activeDoctor.name || '').trim();
      const parts = fullName.split(' ');
      const derivedFirst = activeDoctor.firstName || parts[0] || 'Radhakrishnan';
      const derivedLast = activeDoctor.lastName || parts.slice(1).join(' ') || 'K';

      setProfileData((prev) => ({
        ...prev,
        firstName: activeDoctor.firstName || derivedFirst,
        lastName: activeDoctor.lastName ?? derivedLast,
        gender: activeDoctor.gender || prev.gender || 'Male',
        specialization: activeDoctor.specialization || activeDoctor.department || prev.specialization || 'Cardiology',
        yearsOfExperience: Number(activeDoctor.yearsOfExperience ?? activeDoctor.experienceYears ?? prev.yearsOfExperience ?? 10),
        qualificationDegree: activeDoctor.qualificationDegree || activeDoctor.qualification || prev.qualificationDegree || 'MBBS, MD (Medicine), DM (Cardiology)',
        phone: activeDoctor.phone || prev.phone || '9876543210',
        email: activeDoctor.email || prev.email || 'radha.k@lunarhospitals.in',
        consultationFee: Number(activeDoctor.consultationFee ?? activeDoctor.ConsultationFee ?? prev.consultationFee ?? 1000),
        availableDays: Array.isArray(activeDoctor.availableDays) && activeDoctor.availableDays.length > 0
          ? activeDoctor.availableDays
          : prev.availableDays,
        opdStartTime: activeDoctor.opdStartTime || prev.opdStartTime || '09:00',
        opdEndTime: activeDoctor.opdEndTime || prev.opdEndTime || '14:00',
        opdCabin: activeDoctor.opdCabin || activeDoctor.roomNumber || prev.opdCabin || 'OPD Suite 201',
        dutyStatus: activeDoctor.dutyStatus || activeDoctor.status || doctorStatus || prev.dutyStatus || 'On Duty',
        registrationNumber: activeDoctor.registrationNumber || prev.registrationNumber || 'KMC/84210/2014',
        avatar: activeDoctor.avatar || '/assets/doctor-profile.png',
      }));
    }
  }, [activeDoctor, doctorStatus]);

  // Toggle Available Days
  const handleToggleDay = (day) => {
    const currentDays = profileData.availableDays || [];
    let updated;
    if (currentDays.includes(day)) {
      updated = currentDays.filter((d) => d !== day);
    } else {
      updated = [...currentDays, day].sort((a, b) => ALL_DAYS.indexOf(a) - ALL_DAYS.indexOf(b));
    }
    setProfileData((prev) => ({ ...prev, availableDays: updated }));
    if (fieldErrors.availableDays) {
      setFieldErrors((prev) => ({ ...prev, availableDays: null }));
    }
  };

  // Profile Save Handler (PUT /doctor-profile)
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    // Client-side quick checks for required fields
    const errors = {};
    if (!profileData.firstName?.trim()) errors.firstName = 'First Name is required.';
    if (!profileData.gender) errors.gender = 'Gender is required.';
    if (!profileData.specialization?.trim()) errors.specialization = 'Specialization is required.';
    if (profileData.yearsOfExperience === '' || isNaN(Number(profileData.yearsOfExperience))) {
      errors.yearsOfExperience = 'Years of Experience must be a number (0-70).';
    } else if (Number(profileData.yearsOfExperience) < 0 || Number(profileData.yearsOfExperience) > 70) {
      errors.yearsOfExperience = 'Years of Experience must be between 0 and 70.';
    }
    if (!profileData.qualificationDegree?.trim()) errors.qualificationDegree = 'Qualification / Degree is required.';
    if (!profileData.phone?.trim()) errors.phone = 'Phone number is required.';
    if (!profileData.email?.trim()) errors.email = 'Email address is required.';
    if (profileData.consultationFee === '' || isNaN(Number(profileData.consultationFee)) || Number(profileData.consultationFee) < 0) {
      errors.consultationFee = 'Consultation Fee must be a valid number ≥ 0.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('Please resolve the highlighted validation errors before saving.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Build whole form payload according to API specification
      const payload = {
        firstName: profileData.firstName.trim(),
        lastName: (profileData.lastName || '').trim(),
        gender: profileData.gender,
        specialization: profileData.specialization.trim(),
        yearsOfExperience: Number(profileData.yearsOfExperience || 0),
        qualificationDegree: profileData.qualificationDegree.trim(),
        phone: profileData.phone.trim(),
        email: profileData.email.trim(),
        consultationFee: Number(profileData.consultationFee || 0),
        availableDays: profileData.availableDays || [],
        opdStartTime: to24Hour(profileData.opdStartTime || '09:00'),
        opdEndTime: to24Hour(profileData.opdEndTime || '14:00'),
        opdCabin: (profileData.opdCabin || '').trim(),
        dutyStatus: profileData.dutyStatus || 'On Duty',
        registrationNumber: (profileData.registrationNumber || '').trim(),
      };

      await updateDoctorProfile(payload);
      setIsEditingProfile(false);
    } catch (err) {
      // Handle 422 mapped validation errors
      if (err.errors && Array.isArray(err.errors)) {
        const mapped = {};
        err.errors.forEach((e) => {
          if (e.field) mapped[e.field] = e.message;
        });
        setFieldErrors(mapped);
      }
      setFormError(err.message || 'Failed to update doctor profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Duty Status change from view mode
  const handleQuickStatusChange = async (newStatus) => {
    setProfileData((prev) => ({ ...prev, dutyStatus: newStatus }));
    try {
      await setDoctorStatus(newStatus);
      addToast(`Duty status updated to ${newStatus}`, 'success');
    } catch (err) {
      console.warn('Duty status quick update error:', err);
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

  const displayFullName = profileData.firstName
    ? `${profileData.firstName} ${profileData.lastName || ''}`.trim()
    : 'Dr. Radhakrishnan K';

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <span>Doctor Profile &amp; Clinical Availability</span>
            {isLoadingProfile && (
              <span className="text-[10px] bg-teal-50 text-teal-700 px-2.5 py-0.5 rounded-full border border-teal-200 animate-pulse font-normal">
                Syncing with server...
              </span>
            )}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Registered physician credentials, consultation roster, OPD cabin, and live duty status
          </p>
        </div>

        {/* Quick Duty Status Selector */}
        {!isEditingProfile && (
          <div className="flex items-center gap-2 self-start sm:self-auto bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-2xs">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-2">
              Duty:
            </span>
            <select
              value={profileData.dutyStatus || 'On Duty'}
              onChange={(e) => handleQuickStatusChange(e.target.value)}
              className="text-xs font-bold text-teal-900 bg-teal-50 border border-teal-200/80 rounded-xl px-2.5 py-1 focus:outline-none cursor-pointer"
            >
              <option value="On Duty">● On Duty (Available)</option>
              <option value="In Consultation">● In Consultation</option>
              <option value="On Leave">○ On Leave</option>
              <option value="In OT / Emergency">● In OT / Emergency</option>
            </select>
          </div>
        )}
      </div>

      {/* Master Spotlight Doctor Dossier */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full bg-gradient-to-br from-teal-50/40 via-white to-emerald-50/20 border border-slate-200/90 rounded-3xl p-5 sm:p-7 lg:p-8 shadow-[0_20px_45px_-15px_rgba(13,148,136,0.12),0_2px_6px_rgba(0,0,0,0.03)] relative overflow-hidden group"
      >
        {/* Ambient Radial Flare */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-25 bg-teal-400" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-15 bg-emerald-300" />

        {/* Top Accent Gradient Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-500" />

        {isEditingProfile ? (
          /* ========================================================================= */
          /* EDIT MODE FORM (Matches exact API spec: PUT /doctor-profile)              */
          /* ========================================================================= */
          <form onSubmit={handleProfileSave} className="space-y-6 relative z-10 text-xs">
            {/* Header: Edit Mode Title + Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Edit Doctor Profile &amp; Clinical Form
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Live API integration endpoint: <span className="font-mono text-teal-800">PUT /doctor-profile</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setIsEditingProfile(false);
                    setFormError('');
                    setFieldErrors({});
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Profile to Server</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error Notification Banner */}
            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl flex items-start gap-2.5 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">{formError}</p>
                  {Object.keys(fieldErrors).length > 0 && (
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[11px]">
                      {Object.entries(fieldErrors).map(([field, msg]) => (
                        <li key={field}>
                          <span className="font-semibold">{field}</span>: {msg}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* Form Fields: 15 Exact Contract Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 1. First Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={profileData.firstName}
                  onChange={(e) => {
                    setProfileData({ ...profileData, firstName: e.target.value });
                    if (fieldErrors.firstName) setFieldErrors({ ...fieldErrors, firstName: null });
                  }}
                  placeholder="e.g. Radhakrishnan"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.firstName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.firstName && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.firstName}</p>
                )}
              </div>

              {/* 2. Last Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={profileData.lastName}
                  onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                  placeholder="e.g. K"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* 3. Gender */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Gender *
                </label>
                <select
                  required
                  value={profileData.gender}
                  onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* 4. Specialization */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Specialization *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={profileData.specialization}
                  onChange={(e) => {
                    setProfileData({ ...profileData, specialization: e.target.value });
                    if (fieldErrors.specialization) setFieldErrors({ ...fieldErrors, specialization: null });
                  }}
                  placeholder="e.g. Cardiology"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.specialization ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.specialization && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.specialization}</p>
                )}
              </div>

              {/* 5. Years of Experience */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Years of Experience (0–70) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={70}
                  value={profileData.yearsOfExperience}
                  onChange={(e) => {
                    setProfileData({ ...profileData, yearsOfExperience: e.target.value });
                    if (fieldErrors.yearsOfExperience) setFieldErrors({ ...fieldErrors, yearsOfExperience: null });
                  }}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.yearsOfExperience ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.yearsOfExperience && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.yearsOfExperience}</p>
                )}
              </div>

              {/* 6. Consultation Fee */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Consultation Fee (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={profileData.consultationFee}
                  onChange={(e) => {
                    setProfileData({ ...profileData, consultationFee: e.target.value });
                    if (fieldErrors.consultationFee) setFieldErrors({ ...fieldErrors, consultationFee: null });
                  }}
                  placeholder="e.g. 1000"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.consultationFee ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.consultationFee && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.consultationFee}</p>
                )}
              </div>

              {/* 7. Phone */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={profileData.phone}
                  onChange={(e) => {
                    setProfileData({ ...profileData, phone: e.target.value });
                    if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: null });
                  }}
                  placeholder="e.g. 9876543210"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-mono font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.phone ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.phone && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.phone}</p>
                )}
              </div>

              {/* 8. Email */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email (Login Email) *
                </label>
                <input
                  type="email"
                  required
                  maxLength={150}
                  value={profileData.email}
                  onChange={(e) => {
                    setProfileData({ ...profileData, email: e.target.value });
                    if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: null });
                  }}
                  placeholder="e.g. radha.k@lunarhospitals.in"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.email ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.email}</p>
                )}
              </div>

              {/* 9. Medical Registration Number */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Medical Registration No.
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={profileData.registrationNumber}
                  onChange={(e) => setProfileData({ ...profileData, registrationNumber: e.target.value })}
                  placeholder="e.g. KMC/84210/2014"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-mono font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* 10. Qualification / Degree */}
              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Qualification / Degree *
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={profileData.qualificationDegree}
                  onChange={(e) => {
                    setProfileData({ ...profileData, qualificationDegree: e.target.value });
                    if (fieldErrors.qualificationDegree) setFieldErrors({ ...fieldErrors, qualificationDegree: null });
                  }}
                  placeholder="e.g. MBBS, MD (Medicine), DM (Cardiology)"
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    fieldErrors.qualificationDegree ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-teal-600'
                  }`}
                />
                {fieldErrors.qualificationDegree && (
                  <p className="text-[10px] text-rose-600 mt-1 font-semibold">{fieldErrors.qualificationDegree}</p>
                )}
              </div>

              {/* 11. OPD Cabin */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  OPD Cabin / Suite
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={profileData.opdCabin}
                  onChange={(e) => setProfileData({ ...profileData, opdCabin: e.target.value })}
                  placeholder="e.g. OPD Suite 201"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* 12. OPD Start Time */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  OPD Start Time (24h HH:mm)
                </label>
                <input
                  type="text"
                  value={profileData.opdStartTime}
                  onChange={(e) => setProfileData({ ...profileData, opdStartTime: e.target.value })}
                  placeholder="09:00"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-mono font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* 13. OPD End Time */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  OPD End Time (24h HH:mm)
                </label>
                <input
                  type="text"
                  value={profileData.opdEndTime}
                  onChange={(e) => setProfileData({ ...profileData, opdEndTime: e.target.value })}
                  placeholder="14:00"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-mono font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* 14. Duty Status */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Duty Status
                </label>
                <select
                  value={profileData.dutyStatus}
                  onChange={(e) => setProfileData({ ...profileData, dutyStatus: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:outline-none cursor-pointer"
                >
                  <option value="On Duty">On Duty</option>
                  <option value="In Consultation">In Consultation</option>
                  <option value="On Leave">On Leave</option>
                  <option value="In OT / Emergency">In OT / Emergency</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>

              {/* 15. Available Days (Multi-select) */}
              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Available Days (Click to toggle)
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_DAYS.map((day) => {
                    const isSelected = profileData.availableDays?.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleToggleDay(day)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-teal-800 text-white border-teal-800 shadow-2xs'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300 hover:bg-teal-50/50'
                        }`}
                      >
                        {isSelected ? `✓ ${day}` : day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Form Actions */}
            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2 disabled:opacity-70"
              >
                {isSubmitting ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        ) : (
          /* ========================================================================= */
          /* VIEW MODE (Spotlight Clinical Dossier with Live API Data)                 */
          /* ========================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start relative z-10">
            {/* LEFT COLUMN: Portrait Card */}
            <div className="lg:col-span-3 flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden self-start max-w-[240px] w-full mx-auto lg:mx-0">
              <div className="relative w-full h-56 sm:h-64 lg:h-60 overflow-hidden bg-slate-100 group">
                <img
                  src={profileData.avatar || '/assets/doctor-profile.png'}
                  alt={displayFullName}
                  onError={(e) => {
                    e.currentTarget.src = '/assets/doctor-profile.png';
                  }}
                  className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-500 ease-out"
                />
                <div className="absolute top-2.5 left-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold shadow-xs ${
                      profileData.dutyStatus === 'On Duty'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                        : profileData.dutyStatus === 'On Leave'
                        ? 'bg-rose-50 text-rose-800 border border-rose-300'
                        : 'bg-amber-50 text-amber-800 border border-amber-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        profileData.dutyStatus === 'On Duty'
                          ? 'bg-emerald-600 animate-pulse'
                          : profileData.dutyStatus === 'On Leave'
                          ? 'bg-rose-600'
                          : 'bg-amber-600'
                      }`}
                    />
                    <span>{profileData.dutyStatus || 'On Duty'}</span>
                  </span>
                </div>
              </div>

              {/* Portrait Bottom Meta */}
              <div className="p-3 bg-white border-t border-slate-100 text-center">
                <p className="text-xs font-black text-slate-900 truncate">{displayFullName}</p>
                <p className="text-[10px] text-teal-700 font-semibold truncate">{profileData.specialization}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{profileData.gender}</p>
              </div>
            </div>

            {/* RIGHT COLUMN: Full Clinical Profile Information */}
            <div className="lg:col-span-9 space-y-4">
              {/* Header Badges & Edit Button */}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 pb-2.5 border-b border-slate-200/80">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-900 border border-teal-200 text-[10px] font-bold uppercase tracking-wider shadow-2xs shrink-0">
                    <ShieldCheck className="w-3 h-3 text-teal-700" />
                    <span>Verified Physician</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider shadow-2xs shrink-0">
                    <Award className="w-3 h-3 text-emerald-700" />
                    <span>{profileData.specialization}</span>
                  </span>

                  {profileData.registrationNumber && (
                    <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-600 shrink-0">
                      MCI / State Reg: <strong className="text-slate-800">{profileData.registrationNumber}</strong>
                    </span>
                  )}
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

              {/* Doctor Name, Experience & Qualification */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-sans">
                    {displayFullName}
                  </h2>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {profileData.yearsOfExperience || 10} Years Clinical Experience
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-bold text-teal-800 font-mono">
                  {profileData.qualificationDegree}
                </p>

                {/* Direct Action Contacts */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${profileData.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/90 hover:border-teal-300 text-xs font-semibold transition-all shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5 text-teal-600" />
                    <span className="font-mono">{profileData.phone}</span>
                  </a>

                  <a
                    href={`mailto:${profileData.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200/90 hover:border-teal-300 text-xs font-semibold transition-all shadow-2xs"
                  >
                    <Mail className="w-3.5 h-3.5 text-teal-600" />
                    <span>{profileData.email}</span>
                  </a>
                </div>
              </div>

              {/* 4 Clinical Roster & Facility Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                {/* 1. Consultation Fee */}
                <div className="p-3 bg-white/90 rounded-2xl border border-slate-200/90 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Consultation Fee</span>
                  </div>
                  <p className="text-lg font-black text-slate-900 font-mono">
                    ₹{Number(profileData.consultationFee || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Per outpatient visit</p>
                </div>

                {/* 2. OPD Timings / Shift */}
                <div className="p-3 bg-white/90 rounded-2xl border border-slate-200/90 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">
                    <Clock className="w-3.5 h-3.5 text-teal-600" />
                    <span>OPD Shift Timings</span>
                  </div>
                  <p className="text-xs font-black text-slate-900 font-sans">
                    {to12Hour(profileData.opdStartTime)} – {to12Hour(profileData.opdEndTime)}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    24h: {profileData.opdStartTime} – {profileData.opdEndTime}
                  </p>
                </div>

                {/* 3. OPD Cabin */}
                <div className="p-3 bg-white/90 rounded-2xl border border-slate-200/90 shadow-2xs">
                  <div className="flex items-center gap-2 text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-600" />
                    <span>Assigned Cabin</span>
                  </div>
                  <p className="text-xs font-black text-slate-900 truncate">
                    {profileData.opdCabin || 'OPD Suite 201'}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Clinical consultation suite</p>
                </div>
              </div>

              {/* Available Days Strip */}
              <div className="p-3.5 bg-white/90 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-teal-700" />
                    <span>Available Consultation Days</span>
                  </span>
                  <span className="font-mono text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200 font-bold">
                    {profileData.availableDays?.length || 0} Days Active
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ALL_DAYS.map((day) => {
                    const isAvailable = profileData.availableDays?.includes(day);
                    return (
                      <span
                        key={day}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                          isAvailable
                            ? 'bg-teal-800 text-white border-teal-800 shadow-2xs'
                            : 'bg-slate-50 text-slate-400 border-slate-200 line-through opacity-60'
                        }`}
                      >
                        {day}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Planned Leaves & Emergency Cover Section */}
      <div className="w-full">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4 relative overflow-hidden"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50/80 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0 shadow-2xs">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">
                    Planned Leaves &amp; Emergency Cover
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Schedule conference blocks or personal leaves with designated covering consultant
                  </p>
                </div>
              </div>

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
              {!availability.plannedLeaves || availability.plannedLeaves.length === 0 ? (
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
                          Dates:{' '}
                          <span className="font-semibold text-amber-900">
                            {leave.startDate} to {leave.endDate}
                          </span>{' '}
                          • Covering Consultant:{' '}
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
                  className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xl shadow-xs cursor-pointer"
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

export default ProfilePage;
