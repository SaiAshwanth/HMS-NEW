import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import axiosInstance from '../../../axios/axios';
import { 
  User, Heart, Shield, Save, CheckCircle2, Plus, 
  Trash2, Home, AlertCircle, RefreshCw 
} from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";

const InputField = ({ label, type = 'text', value, onChange, placeholder, error, required = false }) => (
  <div>
    <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 transition-all ${
        error 
          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' 
          : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
      }`}
    />
    {error && <p className="text-[11px] text-rose-500 mt-1 font-medium">{error}</p>}
  </div>
);

const SectionCard = ({ icon: Icon, title, children }) => (
  <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 sm:space-y-5">
    <h3
      className="text-[10.5px] sm:text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] flex items-center gap-2 pb-3 border-b border-slate-100"
      style={{ color: '#0F172A' }}
    >
      <Icon className="w-4 h-4 shrink-0" style={{ color: PRIMARY }} />
      <span>{title}</span>
    </h3>
    {children}
  </div>
);

const ProfileHistory = () => {
  const { 
    patient, 
    updateProfile, 
    setActiveTab, 
    fetchProfile, 
    isProfileLoading, 
    profileError 
  } = usePatient();

  const [formData, setFormData] = useState({
    fullName: '',
    gender: 'Male',
    dateOfBirth: '',
    phone: '',
    email: '',
    address: '',
    bloodGroup: '',
    height: '',
    weight: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',
  });

  const [allergies, setAllergies] = useState([]);
  const [newAllergy, setNewAllergy] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [apiError, setApiError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Sync form data when patient object changes
  useEffect(() => {
    if (patient) {
      setFormData({
        fullName: patient.fullName || [patient.firstName, patient.lastName].filter(Boolean).join(' ') || '',
        gender: patient.gender || 'Male',
        dateOfBirth: patient.dateOfBirth || patient.dob || '',
        phone: patient.phone || '',
        email: patient.email || '',
        address: patient.address || '',
        bloodGroup: patient.bloodGroup || '',
        height: patient.height !== null && patient.height !== undefined ? String(patient.height) : '',
        weight: patient.weight !== null && patient.weight !== undefined ? String(patient.weight) : '',
        emergencyName: patient.relativeName || patient.emergencyContact?.name || '',
        emergencyPhone: patient.relativePhone || patient.emergencyContact?.phone || '',
        emergencyRelation: patient.relativeRelationship || patient.emergencyContact?.relation || '',
      });

      if (Array.isArray(patient.allergies)) {
        setAllergies(patient.allergies);
      } else if (typeof patient.allergies === 'string' && patient.allergies.toLowerCase() !== 'none') {
        setAllergies(patient.allergies.split(',').map((a) => a.trim()).filter(Boolean));
      } else {
        setAllergies([]);
      }
    }
  }, [patient]);

  const handleSave = async (e) => {
    e.preventDefault();
    setApiError('');
    setFieldErrors({});

    const errors = {};
    const todayStr = new Date().toISOString().split('T')[0];

    // Client-side validations
    if (!formData.fullName.trim()) {
      errors.fullName = 'Full Name is required.';
    }
    if (!formData.gender) {
      errors.gender = 'Gender is required.';
    }
    if (!formData.dateOfBirth) {
      errors.dateOfBirth = 'Date of birth is required.';
    } else if (formData.dateOfBirth > todayStr) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required.';
    }
    if (!formData.address.trim()) {
      errors.address = 'Residential address is required.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setApiError('Please fill in all required profile fields.');
      return;
    }

    setIsSaving(true);

    try {
      // Build the complete profile payload (backend clears omitted fields)
      const payload = {
        fullName: formData.fullName.trim(),
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        bloodGroup: formData.bloodGroup || null,
        height: formData.height ? (Number(String(formData.height).replace(/[^0-9.]/g, '')) || null) : null,
        weight: formData.weight ? (Number(String(formData.weight).replace(/[^0-9.]/g, '')) || null) : null,
        allergies: allergies.length > 0 ? allergies.join(', ') : 'None',
        relativeName: formData.emergencyName.trim() || null,
        relativeRelationship: formData.emergencyRelation.trim() || null,
        relativePhone: formData.emergencyPhone.trim() || null,
      };

      const response = await axiosInstance.put('/patient-profile', payload);
      const updatedData = response.data?.data || response.data;

      // Update patient state in context with normalized values
      const normalized = {
        ...patient,
        ...updatedData,
        fullName: updatedData.FullName || payload.fullName,
        gender: updatedData.Gender || payload.gender,
        dateOfBirth: updatedData.DateOfBirth || payload.dateOfBirth,
        dob: updatedData.DateOfBirth || payload.dateOfBirth,
        phone: updatedData.Phone || payload.phone,
        email: updatedData.Email || payload.email,
        address: updatedData.Address || payload.address,
        bloodGroup: updatedData.BloodGroup || payload.bloodGroup,
        height: updatedData.Height !== null && updatedData.Height !== undefined ? String(updatedData.Height) : '',
        weight: updatedData.Weight !== null && updatedData.Weight !== undefined ? String(updatedData.Weight) : '',
        allergies,
        relativeName: updatedData.RelativeName || payload.relativeName,
        relativeRelationship: updatedData.RelativeRelationship || payload.relativeRelationship,
        relativePhone: updatedData.RelativePhone || payload.relativePhone,
        emergencyContact: {
          name: updatedData.RelativeName || payload.relativeName || '',
          relation: updatedData.RelativeRelationship || payload.relativeRelationship || '',
          phone: updatedData.RelativePhone || payload.relativePhone || '',
        },
      };

      updateProfile(normalized);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      const message = data?.message || err.networkDiagnostic || err.message || 'Failed to update profile.';

      if (status === 422 && Array.isArray(data?.errors)) {
        const mapped = {};
        data.errors.forEach((e) => {
          if (e.field) mapped[e.field] = e.message;
        });
        setFieldErrors(mapped);
        setApiError('Validation failed. Please verify the highlighted fields.');
      } else {
        setApiError(message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAllergy = () => {
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      setAllergies([...allergies, newAllergy.trim()]);
      setNewAllergy('');
    }
  };

  const handleRemoveAllergy = (item) => {
    setAllergies(allergies.filter((a) => a !== item));
  };

  const f = (field, required = false) => ({
    value: formData[field],
    required,
    error: fieldErrors[field],
    onChange: (e) => {
      setFormData((p) => ({ ...p, [field]: e.target.value }));
      if (fieldErrors[field]) {
        setFieldErrors((prev) => ({ ...prev, [field]: '' }));
      }
    }
  });

  // Loading state
  if (isProfileLoading && !patient) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs" style={{ fontFamily: ff }}>
        <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h3 className="text-base font-bold text-slate-800">Loading Patient Chart...</h3>
        <p className="text-xs text-slate-500 mt-1">Retrieving official medical records from CareSphere EHR</p>
      </div>
    );
  }

  // Error state (when profile failed to load)
  if (profileError && !patient) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center bg-rose-50 rounded-3xl border border-rose-200 shadow-xs" style={{ fontFamily: ff }}>
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-rose-950">Unable to Retrieve Patient Profile</h3>
        <p className="text-xs text-rose-700 max-w-md mx-auto mt-1 mb-5">{profileError}</p>
        <button
          type="button"
          onClick={fetchProfile}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition shadow-sm cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Profile Connection</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" style={{ fontFamily: ff }}>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
              LUNAR HOSPITALS — PATIENT PORTAL
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
            PATIENT CHART & MEDICAL HISTORY
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your personal demographic chart, emergency contacts, and health conditions.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span>Back to Home</span>
          </button>

          {savedSuccess && (
            <div
              className="flex items-center justify-center gap-2 text-xs font-mono font-bold px-4 py-2 rounded-full border animate-in fade-in"
              style={{ color: PRIMARY, background: `${PRIMARY}10`, borderColor: `${PRIMARY}30` }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>PROFILE UPDATED SUCCESSFULLY</span>
            </div>
          )}
        </div>
      </div>

      {/* Global Error Banner */}
      {apiError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5 sm:space-y-6">

        {/* Patient ID Card */}
        <div
          className="p-4 sm:p-6 rounded-2xl border border-slate-200/80 relative overflow-hidden"
          style={{ background: '#F8FAFB' }}
        >
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-end pointer-events-none overflow-hidden pr-6" aria-hidden="true">
            <span className="text-[5vw] font-extrabold uppercase tracking-[0.4em]" style={{ color: 'rgba(27,73,77,0.05)' }}>
              PATIENT
            </span>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
              <div
                className="w-13 h-13 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center font-black text-xl sm:text-2xl text-white shadow-sm shrink-0"
                style={{ background: PRIMARY }}
              >
                {formData.fullName?.charAt(0) || patient?.fullName?.charAt(0) || 'P'}
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-base sm:text-xl text-slate-900 leading-tight truncate">
                  {formData.fullName || patient?.fullName || 'Registered Patient'}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-[10.5px] sm:text-[11px] font-mono text-slate-600 mt-1">
                  <span className="bg-teal-50 text-teal-800 font-bold px-2 py-0.5 rounded border border-teal-200">
                    MRN: {patient?.PatientMRN || patient?.mrn || 'LH-PENDING'}
                  </span>
                  <span>ID: {patient?.PatientId || patient?.id || '—'}</span>
                  <span>User ID: {patient?.UserId || patient?.userId || '—'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {formData.bloodGroup && (
                    <span
                      className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase"
                      style={{ color: PRIMARY, background: `${PRIMARY}12` }}
                    >
                      {formData.bloodGroup}
                    </span>
                  )}
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {formData.gender}
                  </span>
                  {formData.dateOfBirth && (
                    <span className="text-[10px] font-mono text-slate-500">
                      DOB: {formData.dateOfBirth}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer line */}
          <div className="mt-4 pt-3 border-t border-slate-200/60 text-[8.5px] font-mono tracking-[0.18em] text-slate-400 uppercase truncate">
            CARE SPHERE EHR | VERIFIED LIVE RECORD
          </div>
        </div>

        {/* Basic Personal Info */}
        <SectionCard icon={User} title="PERSONAL INFORMATION">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Full Name" required {...f('fullName', true)} />
            
            <div>
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData((p) => ({ ...p, gender: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {fieldErrors.gender && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.gender}</p>
              )}
            </div>

            <div>
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={formData.dateOfBirth}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, dateOfBirth: e.target.value }));
                  if (fieldErrors.dateOfBirth) setFieldErrors((prev) => ({ ...prev, dateOfBirth: '' }));
                }}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.dateOfBirth
                    ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                }`}
              />
              {fieldErrors.dateOfBirth && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors.dateOfBirth}</p>
              )}
            </div>

            <InputField label="Mobile Number" type="tel" required {...f('phone', true)} />
            <InputField label="Email Address" type="email" {...f('email')} />
            <InputField label="Residential Home Address" required {...f('address', true)} />
          </div>
        </SectionCard>

        {/* Medical Info */}
        <SectionCard icon={Heart} title="MEDICAL IDENTIFIERS">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                Blood Group
              </label>
              <select
                value={formData.bloodGroup}
                onChange={(e) => setFormData((p) => ({ ...p, bloodGroup: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="">-- Optional / Not Tested --</option>
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <InputField label="Height (cm)" {...f('height')} placeholder="e.g. 172" />
            <InputField label="Weight (kg)" {...f('weight')} placeholder="e.g. 68" />
          </div>

          {/* Allergies */}
          <div>
            <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-2">
              Known Allergies
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {allergies.length === 0 ? (
                <span className="text-xs text-slate-400 italic">No allergies documented</span>
              ) : (
                allergies.map((a) => (
                  <span
                    key={a}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-mono font-bold border"
                    style={{ color: '#E11D48', background: '#E11D4810', borderColor: '#E11D4830' }}
                  >
                    {a}
                    <button
                      type="button"
                      onClick={() => handleRemoveAllergy(a)}
                      className="text-rose-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                placeholder="Add allergy (e.g. Penicillin, Latex)..."
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAllergy())}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
              <button
                type="button"
                onClick={handleAddAllergy}
                className="p-2.5 rounded-xl text-white font-bold cursor-pointer"
                style={{ background: PRIMARY }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Emergency Contact */}
        <SectionCard icon={Shield} title="EMERGENCY CONTACT & ATTENDANT">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField label="Attendant Name" {...f('emergencyName')} placeholder="e.g. Suresh" />
            <InputField label="Relationship" {...f('emergencyRelation')} placeholder="e.g. Father" />
            <InputField label="Phone Number" type="tel" {...f('emergencyPhone')} placeholder="e.g. 9000000012" />
          </div>
        </SectionCard>

        {/* Save Button */}
        <div className="flex justify-stretch sm:justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto justify-center text-white font-mono font-bold py-3.5 px-8 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center gap-2 shadow-md cursor-pointer group active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            style={{ background: PRIMARY }}
            onMouseEnter={(e) => !isSaving && (e.currentTarget.style.background = PRIMARY_DARK)}
            onMouseLeave={(e) => !isSaving && (e.currentTarget.style.background = PRIMARY)}
          >
            {isSaving ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                <span>SAVING CHANGES...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>SAVE PROFILE CHANGES</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileHistory;
