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
  Trash2,
  CheckCircle2,
  User,
  Edit2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { DoctorAvailabilityModal } from '../../../components/doctors/DoctorAvailabilityModal';

export const DoctorDetailModal = () => {
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const {
    selectedDoctorForDetail,
    setSelectedDoctorForDetail,
    setDoctorToEdit,
    setIsDoctorModalOpen,
    updateDoctor,
    deleteDoctor,
    getDoctorDetailsByKey,
    appointments,
    patients,
    formatINR,
  } = useHMS();

  const [liveDoc, setLiveDoc] = useState(null);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [fetchError, setFetchError] = useState(null);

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
    if (key) {
      loadDoctorDetails();
    }
  }, [key, loadDoctorDetails]);

  if (!selectedDoctorForDetail) return null;

  const doc = liveDoc || selectedDoctorForDetail;

  const docAppointments = appointments.filter((a) => a.doctorId === doc.id || a.doctorId === doc.DoctorId);
  const assignedPatients = patients.filter((p) => p.assignedDoctorId === doc.id || p.assignedDoctorId === doc.DoctorId);

  const statuses = ['On Duty', 'Available', 'In Surgery', 'On Leave'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl bg-teal-600 flex items-center justify-center font-bold text-white shadow-xs shrink-0">
              <Stethoscope className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">{doc.name}</h3>
                <span className="font-mono text-[11px] text-teal-300 bg-teal-900/50 px-2 py-0.5 rounded border border-teal-700/50 shrink-0">
                  {doc.doctorCode || `LH-DOC-${doc.DoctorId || doc.doctorId || doc.id}`}
                </span>
                {doc.gender && (
                  <span className="text-[10px] font-semibold text-teal-100 bg-teal-800/80 px-2 py-0.5 rounded border border-teal-600/60 shrink-0">
                    {doc.gender}
                  </span>
                )}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-300 flex flex-wrap items-center gap-2 mt-0.5">
                <span>{doc.specialty || doc.specialization} · {doc.experience || doc.yearsOfExperience || 0} Yrs Exp</span>
                {(doc.DoctorId || doc.doctorId) && (
                  <span className="text-teal-400 font-mono text-[11px]">
                    Doctor ID #{doc.DoctorId || doc.doctorId}
                  </span>
                )}
                {(doc.UserId || doc.userId) && (
                  <span className="text-slate-400 font-mono text-[11px]">
                    User #{doc.UserId || doc.userId}
                  </span>
                )}
              </div>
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

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
          {/* Status Switcher */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <span className="text-xs font-semibold text-slate-700 block">Duty Status</span>
              <span className="text-[11px] text-slate-500">Live clinical availability at Lunar Hospitals</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {statuses.map((s) => {
                const isCurrent = (doc.dutyStatus || doc.status) === s;
                return (
                  <button
                    key={s}
                    onClick={async () => {
                      try {
                        await updateDoctor(doc.id, { status: s, dutyStatus: s });
                        await loadDoctorDetails();
                      } catch {}
                    }}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Academic & Professional Credentials */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              Qualifications & Council Registration
            </span>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-start gap-2.5">
                <GraduationCap className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-[10px]">Medical Qualifications / Degree</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {doc.qualificationDegree || doc.qualification || 'MBBS'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/60">
                <Award className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="text-slate-500 block text-[10px]">Medical Registration No.</span>
                  <span className="font-mono font-medium text-slate-800">
                    {doc.registrationNumber || doc.licenseNumber || 'Not Registered'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              Official Contact & Consultation Fee (₹ INR)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Phone:</span>
                <span className="font-mono font-medium text-slate-800">{doc.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Email:</span>
                <span className="font-medium text-slate-800 truncate">{doc.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">OPD Cabin:</span>
                <span className="font-medium text-slate-800">{doc.opdCabin || doc.roomNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-teal-700 text-sm">₹</span>
                <span className="text-slate-500">Consultation Fee:</span>
                <span className="font-mono font-bold text-teal-800">
                  {formatINR(doc.consultationFee ?? doc.ConsultationFee ?? 0)}
                </span>
              </div>
              {doc.username && (
                <div className="flex items-center gap-2 sm:col-span-2 pt-1 border-t border-slate-100">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500">Login Username:</span>
                  <span className="font-mono font-medium text-slate-800">{doc.username}</span>
                </div>
              )}
            </div>
          </div>

          {/* OPD Schedule */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                OPD Schedule & Clinic Timings
              </span>
              <span className="font-mono text-slate-700 font-medium">
                {doc.shiftTime || doc.ShiftTime || doc.opdTimings || `${doc.opdStartTime || '09:00'} - ${doc.opdEndTime || '14:00'}`}
              </span>
            </div>
            <div className="flex flex-wrap gap-1 pt-1">
              {(doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).map((d) => (
                <span
                  key={d}
                  className="px-2 py-0.5 text-[10px] font-semibold bg-white text-teal-800 border border-teal-200 rounded"
                >
                  {d}
                </span>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Live Doctor Availability API</span>
              <button
                type="button"
                onClick={() => setIsAvailabilityOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                <span>Manage Availability Schedule (API)</span>
              </button>
            </div>
          </div>

          {/* Current Clinical Workload */}
          <div className="grid grid-cols-2 gap-3 text-center text-xs">
            <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-100">
              <span className="text-xl font-bold font-mono text-teal-800 block">
                {assignedPatients.length}
              </span>
              <span className="text-[11px] text-slate-600">Assigned Inpatients</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-xl font-bold font-mono text-slate-800 block">
                {docAppointments.length}
              </span>
              <span className="text-[11px] text-slate-600">Appointments Today</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 shrink-0">
          <button
            onClick={() => {
              if (confirm(`Remove ${doc.name} from Lunar Hospitals roster?`)) {
                deleteDoctor(doc.id || doc.DoctorId || doc.doctorId);
                setSelectedDoctorForDetail(null);
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Deactivate Doctor
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDoctorToEdit(doc);
                setSelectedDoctorForDetail(null);
                setIsDoctorModalOpen(true);
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Doctor</span>
            </button>
            <button
              onClick={() => setSelectedDoctorForDetail(null)}
              className="flex-1 sm:flex-none px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-center"
            >
              Close Roster Record
            </button>
          </div>
        </div>
      </div>

      {/* Doctor Availability Slots Modal */}
      <DoctorAvailabilityModal
        isOpen={isAvailabilityOpen}
        onClose={() => setIsAvailabilityOpen(false)}
        doctor={doc}
      />
    </div>
  );
};

export default DoctorDetailModal;
