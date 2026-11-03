import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Stethoscope,
  GraduationCap,
  Award,
  Phone,
  Mail,
  Building,
  DollarSign,
  Calendar,
  Clock,
  UserX,
  CheckCircle2,
  User,
  Edit2,
  RefreshCw,
  AlertCircle,
  ShieldAlert
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

export const DoctorDetailModal = () => {
  const {
    selectedDoctorForDetail,
    setSelectedDoctorForDetail,
    setDoctorToEdit,
    setIsDoctorModalOpen,
    deactivateDoctor,
    getDoctorDetailsByKey,
    appointments,
    patients,
    formatINR,
  } = useHMS();

  const [liveDoc, setLiveDoc] = useState(null);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Deactivation confirmation modal state
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const key =
    selectedDoctorForDetail?.DoctorId ||
    selectedDoctorForDetail?.doctorId ||
    selectedDoctorForDetail?.username ||
    selectedDoctorForDetail?.id;

  const loadDoctorDetails = useCallback(async () => {
    if (!key || !getDoctorDetailsByKey) return;
    setIsLoadingLive(true);
    setFetchError(null);
    try {
      const detailed = await getDoctorDetailsByKey(key);
      if (detailed) {
        setLiveDoc(detailed);
      }
    } catch (err) {
      setFetchError(err.message || 'Failed to fetch live doctor details from backend.');
    } finally {
      setIsLoadingLive(false);
    }
  }, [key, getDoctorDetailsByKey]);

  useEffect(() => {
    setLiveDoc(null);
    setFetchError(null);
    setShowDeactivateConfirm(false);
    if (key) {
      loadDoctorDetails();
    }
  }, [key, loadDoctorDetails]);

  if (!selectedDoctorForDetail) return null;

  const doc = liveDoc || selectedDoctorForDetail;

  const docAppointments = appointments.filter(
    (a) => a.doctorId === doc.id || a.doctorId === doc.DoctorId
  );
  const assignedPatients = patients.filter(
    (p) => p.assignedDoctorId === doc.id || p.assignedDoctorId === doc.DoctorId
  );

  // Handle deactivation confirmation
  const handleConfirmDeactivate = async () => {
    if (isDeactivating) return;
    setIsDeactivating(true);
    try {
      await deactivateDoctor(doc.id || doc.DoctorId);
      setShowDeactivateConfirm(false);
      setSelectedDoctorForDetail(null);
    } catch {
      // Error toast handled in deactivateDoctor
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleEdit = () => {
    setDoctorToEdit(doc);
    setSelectedDoctorForDetail(null);
    setIsDoctorModalOpen(true);
  };

  const cleanFirstName = doc.firstName || (doc.name ? doc.name.replace(/^Dr\.?\s*/i, '').split(' ')[0] : 'Doctor');
  const cleanLastName = doc.lastName || (doc.name ? doc.name.replace(/^Dr\.?\s*/i, '').split(' ').slice(1).join(' ') : '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
        {/* Header - Standardized with dark slate-900 banner */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-teal-600 flex items-center justify-center font-bold text-white shadow-xs shrink-0">
              <Stethoscope className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white truncate">{doc.name}</h2>
                <span className="font-mono text-[11px] text-teal-300 bg-teal-900/60 px-2 py-0.5 rounded border border-teal-700/60 shrink-0">
                  {doc.doctorCode || `LH-DOC-${doc.DoctorId || doc.doctorId || doc.id}`}
                </span>
                {doc.gender && (
                  <span className="text-[10px] font-semibold text-teal-100 bg-teal-800/80 px-2 py-0.5 rounded border border-teal-600/60 shrink-0">
                    {doc.gender}
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate mt-0.5">
                Specialist Roster Details · Super Admin Clinical Console · Lunar Hospitals
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={loadDoctorDetails}
              disabled={isLoadingLive}
              title="Refresh live profile from GET /doctor-profiles/:key"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingLive ? 'animate-spin text-teal-400' : ''}`} />
            </button>
            <button
              onClick={() => setSelectedDoctorForDetail(null)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Fetch Error Banner */}
        {fetchError && (
          <div className="px-4 sm:px-6 py-2.5 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{fetchError}</span>
            </div>
            <button
              onClick={loadDoctorDetails}
              className="px-2 py-0.5 text-[11px] font-semibold bg-rose-100 hover:bg-rose-200 text-rose-900 rounded border border-rose-300 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content Body - Standardized Sections */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1 min-h-0">
          {/* Section 1: Physician Personal & Academic Credentials */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                1. Physician Personal & Credentials
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  First Name
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800">
                  {cleanFirstName}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Last Name
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800">
                  {cleanLastName || '—'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Gender
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800">
                  {doc.gender || 'Male'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Medical Speciality
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800">
                  {doc.specialty || doc.specialization || 'Cardiology'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Clinical Experience
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-800">
                  {doc.experience || doc.yearsOfExperience || 0} Years
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Qualification / Degree
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800">
                  {doc.qualification || doc.qualificationDegree || 'MBBS'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Contact Phone Number (+91)
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-800">
                  {doc.phone || '—'}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Official Email Address
                </label>
                <div className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 truncate">
                  {doc.email || '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Clinical OPD & Practice Setup */}
          <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-teal-200/60">
              <Building className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                2. Clinical OPD & Practice Setup
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Consultation Fee (₹ INR)
                </label>
                <div className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-mono font-bold text-teal-800 text-sm">
                  {formatINR(doc.consultationFee ?? doc.ConsultationFee ?? 1000)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  OPD Cabin / Suite
                </label>
                <div className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-800">
                  {doc.opdCabin || doc.roomNumber || 'OPD Suite 201'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Medical Council Registration No.
                </label>
                <div className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-mono text-slate-800">
                  {doc.registrationNumber || doc.licenseNumber || 'NMC/84210/2020'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  OPD Shift Timings
                </label>
                <div className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-mono text-slate-700">
                  {doc.shiftTime || doc.ShiftTime || doc.opdTimings || `${doc.opdStartTime || '09:00'} - ${doc.opdEndTime || '14:00'}`}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Available Practice Days
                </label>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).map((d) => (
                    <span
                      key={d}
                      className="px-2.5 py-1 text-xs font-semibold bg-white text-teal-800 border border-teal-200 rounded-md shadow-2xs"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: System Identification & Workload */}
          <div className="p-4 bg-slate-900/[0.03] rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-200">
              <ShieldAlert className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                3. System Identification & Current Clinical Workload
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Doctor Code
                </label>
                <div className="px-3 py-2 text-xs font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg">
                  {doc.doctorCode || `LH-DOC-${doc.id}`}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Portal Login Username
                </label>
                <div className="px-3 py-2 text-xs font-mono text-slate-700 bg-white border border-slate-200 rounded-lg">
                  {doc.username ? `@${doc.username}` : 'No username set'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Assigned Inpatients
                </label>
                <div className="px-3 py-2 text-xs font-mono font-bold text-teal-800 bg-white border border-slate-200 rounded-lg">
                  {assignedPatients.length} Active Patients
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Today's Appointments
                </label>
                <div className="px-3 py-2 text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 rounded-lg">
                  {docAppointments.length} Booked
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-4 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={() => setShowDeactivateConfirm(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
            >
              <UserX className="w-3.5 h-3.5" />
              <span>Deactivate Doctor</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleEdit}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Doctor</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDoctorForDetail(null)}
                className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-center"
              >
                Close Roster Record
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Alert Before Deactivating */}
      {showDeactivateConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-md space-y-4 max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <UserX className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">
                  Deactivate Doctor
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {doc.name} · {doc.specialty}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed overflow-y-auto flex-1 min-h-0">
              Are you sure you want to deactivate {doc.name.startsWith('Dr.') ? doc.name : `Dr. ${doc.name}`}?
            </p>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] text-amber-800 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Roster & Access Update Notice</span>
              </p>
              <p className="text-slate-600 leading-normal">
                This will set the doctor's roster status to Inactive and suspend portal login access while preserving all clinical appointment history, patients, and credentials.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 text-xs shrink-0">
              <button
                type="button"
                onClick={() => setShowDeactivateConfirm(false)}
                disabled={isDeactivating}
                className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                disabled={isDeactivating}
                className="px-4 py-2 font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeactivating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeactivating ? 'Deactivating...' : 'Confirm Deactivation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDetailModal;
