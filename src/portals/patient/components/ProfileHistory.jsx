import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { User, Heart, Shield, Save, CheckCircle2, Plus, Trash2, Home } from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";


const InputField = ({ label, type = 'text', value, onChange, placeholder }) => (
  <div>
    <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 transition-all"
    />
  </div>
);

const SectionCard = ({ icon: Icon, title, children }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
    <h3
      className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] flex items-center gap-2 pb-3 border-b border-slate-100"
      style={{ color: '#0F172A' }}
    >
      <Icon className="w-4 h-4" style={{ color: PRIMARY }} />
      {title}
    </h3>
    {children}
  </div>
);

const ProfileHistory = () => {
  const { patient, updateProfile, setActiveTab } = usePatient();
  const [formData, setFormData] = useState({
    fullName: patient?.fullName || '',
    email: patient?.email || '',
    phone: patient?.phone || '',
    address: patient?.address || '',
    bloodGroup: patient?.bloodGroup || '',
    height: patient?.height || '',
    weight: patient?.weight || '',
    emergencyName: patient?.emergencyContact?.name || '',
    emergencyPhone: patient?.emergencyContact?.phone || '',
    emergencyRelation: patient?.emergencyContact?.relation || '',
  });

  const [allergies, setAllergies] = useState(patient.allergies || []);
  const [newAllergy, setNewAllergy] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      bloodGroup: formData.bloodGroup,
      height: formData.height,
      weight: formData.weight,
      emergencyContact: {
        name: formData.emergencyName,
        phone: formData.emergencyPhone,
        relation: formData.emergencyRelation
      },
      allergies
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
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

  const f = (field) => ({
    value: formData[field],
    onChange: (e) => setFormData((p) => ({ ...p, [field]: e.target.value }))
  });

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
          <h2 className="text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
            PATIENT CHART &<br />MEDICAL HISTORY
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage your personal demographic chart, emergency contacts, and health conditions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-teal-600" />
            <span>Back to Home</span>
          </button>

          {savedSuccess && (
            <div
              className="flex items-center gap-2 text-xs font-mono font-bold px-4 py-2 rounded-full border"
              style={{ color: PRIMARY, background: `${PRIMARY}10`, borderColor: `${PRIMARY}30` }}
            >
              <CheckCircle2 className="w-4 h-4" /> PROFILE UPDATED SUCCESSFULLY
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Patient ID Card */}
        <div
          className="p-6 rounded-2xl border border-slate-200/80 relative overflow-hidden"
          style={{ background: '#F8FAFB' }}
        >
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-end pointer-events-none overflow-hidden pr-6" aria-hidden="true">
            <span className="text-[5vw] font-extrabold uppercase tracking-[0.4em]" style={{ color: 'rgba(27,73,77,0.05)' }}>
              PATIENT
            </span>
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl text-white shadow-sm"
              style={{ background: PRIMARY }}
            >
              {patient.fullName?.charAt(0) || 'P'}
            </div>
            <div>
              <h3 className="font-extrabold text-xl text-slate-900">{patient.fullName}</h3>
              <p className="text-[10.5px] font-mono text-slate-500 mt-0.5">{patient.id}</p>
              <div className="flex items-center gap-3 mt-2">
                <span
                  className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase"
                  style={{ color: PRIMARY, background: `${PRIMARY}12` }}
                >
                  {patient.bloodGroup}
                </span>
                {patient.chronicConditions?.slice(0, 1).map(c => (
                  <span key={c} className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Footer line */}
          <div className="mt-4 pt-3 border-t border-slate-200/60 text-[8.5px] font-mono tracking-[0.18em] text-slate-400 uppercase">
            PEOPLE | SCIENCE | A HEALTHIER TOMORROW
          </div>
        </div>

        {/* Basic Personal Info */}
        <SectionCard icon={User} title="PERSONAL INFORMATION">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Full Name" {...f('fullName')} />
            <InputField label="Email Address" type="email" {...f('email')} />
            <InputField label="Mobile Number" type="tel" {...f('phone')} />
            <InputField label="Home Address" {...f('address')} />
          </div>
        </SectionCard>

        {/* Medical Info */}
        <SectionCard icon={Heart} title="MEDICAL IDENTIFIERS">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">Blood Group</label>
              <select
                value={formData.bloodGroup}
                onChange={(e) => setFormData(p => ({ ...p, bloodGroup: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <InputField label="Height" {...f('height')} placeholder="e.g. 168 cm" />
            <InputField label="Weight" {...f('weight')} placeholder="e.g. 62 kg" />
          </div>

          {/* Allergies */}
          <div>
            <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-2">
              Known Allergies
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {allergies.map((a) => (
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
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                placeholder="Add new allergy..."
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAllergy())}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none"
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

          {/* Insurance */}
          <div
            className="p-4 rounded-xl border space-y-1.5"
            style={{ background: `${PRIMARY}06`, borderColor: `${PRIMARY}20` }}
          >
            <h4 className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.15em]" style={{ color: PRIMARY }}>
              INSURANCE COVERAGE
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-400 text-[9.5px] font-mono uppercase block">Provider</span>
                <span className="font-bold text-slate-900">{patient.insurance?.provider}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[9.5px] font-mono uppercase block">Policy No.</span>
                <span className="font-bold text-slate-900 font-mono">{patient.insurance?.policyNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[9.5px] font-mono uppercase block">Valid Until</span>
                <span className="font-bold text-slate-900">{patient.insurance?.validUntil}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[9.5px] font-mono uppercase block">Coverage</span>
                <span className="font-bold text-slate-900">{patient.insurance?.coverage}</span>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Emergency Contact */}
        <SectionCard icon={Shield} title="EMERGENCY CONTACT">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField label="Contact Name" {...f('emergencyName')} />
            <InputField label="Relationship" {...f('emergencyRelation')} />
            <InputField label="Phone Number" type="tel" {...f('emergencyPhone')} />
          </div>
        </SectionCard>

        {/* Past Surgeries */}
        <SectionCard icon={Heart} title="SURGICAL & CLINICAL HISTORY">
          <div className="space-y-2">
            {patient.pastSurgeries?.map((s) => (
              <div
                key={s}
                className="flex items-center gap-2 p-3 rounded-xl text-sm font-semibold text-slate-700 border border-slate-100 bg-slate-50"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PRIMARY }} />
                {s}
              </div>
            ))}
            {patient.chronicConditions?.map((c) => (
              <div
                key={c}
                className="flex items-center gap-2 p-3 rounded-xl text-sm font-semibold text-slate-700 border border-amber-100 bg-amber-50/60"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                {c} <span className="text-[10px] font-mono font-bold text-amber-600 ml-1">(CHRONIC)</span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="text-white font-mono font-bold py-3.5 px-8 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center gap-2 shadow-md cursor-pointer group active:scale-[0.98]"
            style={{ background: PRIMARY }}
            onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
            onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
          >
            <Save className="w-4 h-4" />
            SAVE PROFILE CHANGES
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileHistory;
