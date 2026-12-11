import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Pill,
  User,
  Phone,
  Mail,
  Clock,
  Shield,
  Edit2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Calendar
} from 'lucide-react';
import {
  pharmacistService,
  extractPharmacistApiError,
  validateShiftTimes
} from '../../../services/pharmacistService.js';
import { useHMS } from '../context/HMSContext.jsx';

// "09:00", "09:00:00" or "1970-01-01T09:00:00.000Z" -> "09:00" (time inputs need HH:mm)
const toHHMM = (t) => (t ? (String(t).includes('T') ? String(t).slice(11, 16) : String(t).slice(0, 5)) : '');

export const PharmacistDetailModal = ({
  isOpen,
  onClose,
  pharmacist: initialPharmacist,
  onUpdated,
  readOnly = false, // Admin portal: view only, no Edit
  fetchById = pharmacistService.getPharmacistById, // Admin passes GET /admin/pharmacists/:id
}) => {
  const { showToast } = useHMS();

  const [pharmacist, setPharmacist] = useState(initialPharmacist);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    shiftStartTime: '09:00',
    shiftEndTime: '17:00',
  });

  // PharmacistId from initialPharmacist
  const pharmacistId =
    initialPharmacist?.PharmacistId ??
    initialPharmacist?.pharmacistId ??
    initialPharmacist?.id;

  const loadDetails = useCallback(async () => {
    if (!pharmacistId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchById(pharmacistId);
      const data = res.pharmacist;
      setPharmacist(data);
      setFormData({
        firstName: data.FirstName || data.firstName || '',
        lastName: data.LastName || data.lastName || '',
        phone: data.Phone || data.phone || '',
        email: data.Email || data.email || '',
        shiftStartTime: toHHMM(data.ShiftStartTime || data.shiftStartTime) || '09:00',
        shiftEndTime: toHHMM(data.ShiftEndTime || data.shiftEndTime) || '17:00',
      });
    } catch (err) {
      const parsed = extractPharmacistApiError(err, 'Failed to fetch pharmacist details.');
      setError(parsed);
      // Fallback to initial data if available
      if (initialPharmacist) {
        setFormData({
          firstName: initialPharmacist.FirstName || initialPharmacist.firstName || '',
          lastName: initialPharmacist.LastName || initialPharmacist.lastName || '',
          phone: initialPharmacist.Phone || initialPharmacist.phone || '',
          email: initialPharmacist.Email || initialPharmacist.email || '',
          shiftStartTime: toHHMM(initialPharmacist.ShiftStartTime || initialPharmacist.shiftStartTime) || '09:00',
          shiftEndTime: toHHMM(initialPharmacist.ShiftEndTime || initialPharmacist.shiftEndTime) || '17:00',
        });
      }
    } finally {
      setLoading(false);
    }
  }, [pharmacistId, initialPharmacist, fetchById]);

  useEffect(() => {
    if (isOpen && pharmacistId) {
      setIsEditing(false);
      setFormErrors({});
      loadDetails();
    }
  }, [isOpen, pharmacistId, loadDetails]);

  if (!isOpen || !initialPharmacist) return null;

  const resolvedUserId =
    pharmacist?.UserId ??
    pharmacist?.userId ??
    initialPharmacist?.UserId ??
    initialPharmacist?.userId;

  const handleSave = async (e) => {
    e.preventDefault();
    setFormErrors({});

    const clientErrors = {};
    if (!formData.firstName.trim()) {
      clientErrors.firstName = 'First name is required (max 75 characters).';
    }
    if (!formData.phone.trim()) {
      clientErrors.phone = 'Phone number is required.';
    }

    // Time validation
    const timeCheck = validateShiftTimes(formData.shiftStartTime, formData.shiftEndTime);
    if (!timeCheck.valid) {
      clientErrors.shiftEndTime = timeCheck.error;
    }

    if (Object.keys(clientErrors).length > 0) {
      setFormErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Update basic info by PharmacistId in URL: PUT /superadmin/pharmacists/:pharmacistId
      await pharmacistService.updatePharmacistByPharmacistId(pharmacistId, {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim() || null,
        phone: formData.phone.trim(),
        email: formData.email.trim() || null,
      });

      // 2. If userId is available, update shift timings via PUT /superadmin/pharmacists
      if (resolvedUserId) {
        try {
          await pharmacistService.updatePharmacistProfileByUserId({
            userId: Number(resolvedUserId),
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim() || null,
            phone: formData.phone.trim(),
            shiftStartTime: formData.shiftStartTime.trim(),
            shiftEndTime: formData.shiftEndTime.trim(),
          });
        } catch (shiftErr) {
          console.warn('Shift timings update warning:', shiftErr);
        }
      }

      showToast('Pharmacist Updated', 'Pharmacist profile was updated successfully.', 'success');
      setIsEditing(false);
      await loadDetails();
      if (onUpdated) onUpdated();
    } catch (err) {
      const parsed = extractPharmacistApiError(err, 'Failed to update pharmacist record.');
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setFormErrors(parsed.fieldErrors);
      } else {
        setFormErrors({ general: parsed.message });
      }
      showToast('Update Failed', parsed.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentFirst = formData.firstName || pharmacist?.FirstName || pharmacist?.firstName || 'Pharmacist';
  const currentLast = formData.lastName || pharmacist?.LastName || pharmacist?.lastName || '';
  const currentPhone = formData.phone || pharmacist?.Phone || pharmacist?.phone || 'N/A';
  const currentEmail = formData.email || pharmacist?.Email || pharmacist?.email || 'N/A';
  const currentUsername = pharmacist?.Username || pharmacist?.username || initialPharmacist?.Username || 'N/A';
  const shiftOf = (k) => {
    const t = pharmacist?.[k[0]] ?? pharmacist?.[k[1]] ?? initialPharmacist?.[k[0]] ?? initialPharmacist?.[k[1]];
    return t ? (String(t).includes('T') ? String(t).slice(11, 16) : String(t).slice(0, 5)) : '';
  };
  const viewStart = shiftOf(['ShiftStartTime', 'shiftStartTime']);
  const viewEnd = shiftOf(['ShiftEndTime', 'shiftEndTime']);
  const activeFlag = pharmacist?.IsActive ?? pharmacist?.isActive ?? initialPharmacist?.IsActive ?? initialPharmacist?.isActive;
  const isActive = activeFlag !== false && activeFlag !== 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shrink-0 shadow-md">
              <Pill className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {currentFirst} {currentLast}
                </h3>
                <span className="font-mono text-[11px] text-teal-300 bg-teal-900/60 px-2 py-0.5 rounded border border-teal-700/50 shrink-0">
                  Pharmacist #{pharmacistId}
                </span>
                {resolvedUserId && (
                  <span className="font-mono text-[11px] text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 shrink-0">
                    User Auth ID #{resolvedUserId}
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Central Dispensary Staff · Lunar Hospitals
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
          {loading && (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-500">
              <RefreshCw className="w-6 h-6 animate-spin text-teal-600" />
              <span className="text-xs">Loading pharmacist details (#{pharmacistId})...</span>
            </div>
          )}

          {!loading && error && (
            <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{error.message}</p>
                <p className="text-[11px] text-amber-700 mt-0.5">Showing cached baseline profile data.</p>
              </div>
            </div>
          )}

          {formErrors.general && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{formErrors.general}</span>
            </div>
          )}

          {/* VIEW MODE */}
          {!isEditing && (
            <div className="space-y-4">
              {/* ID Breakdown Alert */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-semibold block text-slate-900">Database Keys Separation:</span>
                  <span className="text-[11px] text-slate-500">
                    Pharmacist Profile ID: <strong className="font-mono text-teal-800">#{pharmacistId}</strong> · User Account ID: <strong className="font-mono text-slate-800">#{resolvedUserId || 'Unassigned'}</strong>
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isActive ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {isActive ? 'Active Staff' : 'Inactive'}
                </span>
              </div>

              {/* Information Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-teal-600" />
                    Pharmacist Full Name
                  </span>
                  <p className="font-bold text-slate-900 text-sm">{currentFirst} {currentLast}</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-teal-600" />
                    Login Username
                  </span>
                  <p className="font-bold text-slate-900 font-mono text-sm">@{currentUsername}</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-teal-600" />
                    Phone Contact
                  </span>
                  <p className="font-bold text-slate-900 font-mono">{currentPhone}</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-teal-600" />
                    Email Address
                  </span>
                  <p className="font-medium text-slate-900 truncate">{currentEmail}</p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1 sm:col-span-2">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-teal-600" />
                    Shift Timings (24-Hour HH:mm)
                  </span>
                  <p className="font-bold text-slate-900 font-mono">
                    {viewStart && viewEnd ? `${viewStart} – ${viewEnd} IST` : 'Not set'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* EDIT MODE */}
          {isEditing && (
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs">
                Editing Pharmacist Profile (PUT /superadmin/pharmacists/{pharmacistId})
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={75}
                    value={formData.firstName}
                    onChange={(e) => {
                      setFormData((p) => ({ ...p, firstName: e.target.value }));
                      if (formErrors.firstName) setFormErrors((p) => ({ ...p, firstName: null }));
                    }}
                    className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                      formErrors.firstName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                  />
                  {formErrors.firstName && <p className="text-[11px] text-rose-500 mt-1">{formErrors.firstName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Last Name <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={75}
                    value={formData.lastName}
                    onChange={(e) => setFormData((p) => ({ ...p, lastName: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData((p) => ({ ...p, phone: e.target.value }));
                      if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: null }));
                    }}
                    placeholder="9876543210"
                    className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                      formErrors.phone ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                  />
                  {formErrors.phone && <p className="text-[11px] text-rose-500 mt-1">{formErrors.phone}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Shift Start (HH:mm 24-hr) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.shiftStartTime}
                    onChange={(e) => {
                      setFormData((p) => ({ ...p, shiftStartTime: e.target.value }));
                      if (formErrors.shiftEndTime) setFormErrors((p) => ({ ...p, shiftEndTime: null }));
                    }}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Shift End (HH:mm 24-hr) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.shiftEndTime}
                    onChange={(e) => {
                      setFormData((p) => ({ ...p, shiftEndTime: e.target.value }));
                      if (formErrors.shiftEndTime) setFormErrors((p) => ({ ...p, shiftEndTime: null }));
                    }}
                    className={`w-full px-3 py-2 text-xs font-mono bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                      formErrors.shiftEndTime ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                  />
                  {formErrors.shiftEndTime && (
                    <p className="text-[11px] text-rose-500 mt-1">{formErrors.shiftEndTime}</p>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 shrink-0">
          {!isEditing ? (
            <>
              {readOnly ? <span /> : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-teal-600" />
                <span>Edit Pharmacist Profile</span>
              </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-center"
              >
                Close Record
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setFormErrors({});
                }}
                disabled={isSubmitting}
                className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50 text-center"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacistDetailModal;
