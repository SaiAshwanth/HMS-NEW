import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { User, Heart, ShieldCheck, ArrowRight, AlertCircle, ArrowLeft, Activity } from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";

const PatientRegister = () => {
  const { registerUser, setActiveTab } = usePatient();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'Female',
    bloodGroup: 'O+',
    emergencyContactName: '',
    emergencyContactPhone: '',
    allergies: '',
    hasAsthma: false,
    hasDiabetes: false,
    hasHypertension: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMsg('Please complete all required fields.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const chronicList = [];
      if (formData.hasAsthma) chronicList.push('Asthma');
      if (formData.hasDiabetes) chronicList.push('Diabetes');
      if (formData.hasHypertension) chronicList.push('Hypertension');

      registerUser({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob || '1995-01-01',
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        emergencyContact: {
          name: formData.emergencyContactName || 'N/A',
          phone: formData.emergencyContactPhone || 'N/A',
          relation: 'Emergency'
        },
        allergies: formData.allergies ? formData.allergies.split(',').map(a => a.trim()).filter(Boolean) : [],
        chronicConditions: chronicList,
        pastSurgeries: [],
        height: '170 cm',
        weight: '65 kg',
        address: 'Please update your address in profile.',
        insurance: {
          provider: 'Self-Pay',
          policyNumber: 'N/A',
          validUntil: 'N/A',
          coverage: 'N/A'
        }
      });
    }, 900);
  };

  const inputCls = "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400";
  const labelCls = "block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5";

  return (
    <div
      className="min-h-screen w-full flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden"
      style={{ background: '#F8FAFB', fontFamily: ff }}
    >
      {/* Background watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden" aria-hidden="true">
        <span
          className="text-[12vw] font-extrabold uppercase whitespace-nowrap"
          style={{ color: 'rgba(13,148,136,0.04)', letterSpacing: '0.35em' }}
        >
          LUNAR HOSPITALS
        </span>
      </div>

      {/* Top status pill */}
      <div className="absolute top-6 left-6 hidden sm:flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] text-slate-500 uppercase bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200/70 shadow-xs">
        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
        NEW PATIENT REGISTRATION
      </div>

      {/* Top brand stamp */}
      <div className="absolute top-6 right-6 text-right text-[9px] font-mono tracking-[0.2em] text-slate-400 uppercase hidden sm:block">
        LUNAR HOSPITALS<br />PATIENT PORTAL
      </div>

      <div className="w-full max-w-2xl relative z-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
              style={{ background: PRIMARY }}
            >
              <Activity className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div className="text-left">
              <span className="block text-[11px] font-mono tracking-[0.22em] text-slate-900 font-bold uppercase">
                LUNAR HOSPITALS
              </span>
              <span className="block text-[9.5px] font-mono tracking-[0.18em] font-semibold uppercase" style={{ color: PRIMARY }}>
                NEW PATIENT REGISTRATION
              </span>
            </div>
          </div>

          <h1
            className="font-extrabold text-3xl sm:text-4xl tracking-tight leading-[1.05] uppercase"
            style={{ color: '#0F172A' }}
          >
            CREATE YOUR<br />
            <span style={{ color: PRIMARY }}>PATIENT ACCOUNT.</span>
          </h1>
          <p className="text-slate-500 text-sm mt-3 max-w-xs mx-auto">
            Complete the form below to join the Lunar Health patient network.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl p-6 sm:p-8 space-y-6">

          {/* Back to Login */}
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className="text-[10.5px] font-mono font-bold uppercase tracking-wide flex items-center gap-1 cursor-pointer"
            style={{ color: PRIMARY }}
          >
            <ArrowLeft className="w-4 h-4" /> BACK TO SIGN IN
          </button>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Personal Details */}
            <div>
              <h3
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.18em] pb-2 border-b border-slate-100 mb-4 flex items-center gap-2"
                style={{ color: '#0F172A' }}
              >
                <User className="w-4 h-4" style={{ color: PRIMARY }} />
                PERSONAL DETAILS
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Full Name *</label>
                  <input name="fullName" type="text" required value={formData.fullName} onChange={handleChange} placeholder="e.g. Eleanor Vance" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Email Address *</label>
                  <input name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="your@email.com" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Mobile Number *</label>
                  <input name="phone" type="tel" required value={formData.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Date of Birth</label>
                  <input name="dob" type="date" value={formData.dob} onChange={handleChange} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className={inputCls}>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other / Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Medical Info */}
            <div>
              <h3
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.18em] pb-2 border-b border-slate-100 mb-4 flex items-center gap-2"
                style={{ color: '#0F172A' }}
              >
                <Heart className="w-4 h-4 text-rose-500" />
                MEDICAL INFORMATION
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Blood Group</label>
                  <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className={inputCls}>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Known Allergies (comma-separated)</label>
                  <input name="allergies" type="text" value={formData.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Peanuts" className={inputCls} />
                </div>
              </div>

              <div className="mt-4">
                <label className={labelCls}>Chronic Conditions (select all that apply)</label>
                <div className="flex flex-wrap gap-3 mt-1">
                  {[
                    { name: 'hasAsthma', label: 'Asthma' },
                    { name: 'hasDiabetes', label: 'Diabetes' },
                    { name: 'hasHypertension', label: 'Hypertension' },
                  ].map(({ name, label }) => (
                    <label key={name} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name={name}
                        checked={formData[name]}
                        onChange={handleChange}
                        className="rounded cursor-pointer"
                        style={{ accentColor: PRIMARY }}
                      />
                      <span className="text-sm font-semibold text-slate-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div>
              <h3
                className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.18em] pb-2 border-b border-slate-100 mb-4 flex items-center gap-2"
                style={{ color: '#0F172A' }}
              >
                <ShieldCheck className="w-4 h-4" style={{ color: PRIMARY }} />
                EMERGENCY CONTACT
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Contact Name</label>
                  <input name="emergencyContactName" type="text" value={formData.emergencyContactName} onChange={handleChange} placeholder="e.g. Robert Vance" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Contact Phone</label>
                  <input name="emergencyContactPhone" type="tel" value={formData.emergencyContactPhone} onChange={handleChange} placeholder="+1 (555) 000-0000" className={inputCls} />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full text-white font-mono font-bold py-3.5 px-6 rounded-full transition-all flex items-center justify-center gap-2.5 text-[11.5px] uppercase tracking-[0.15em] cursor-pointer disabled:opacity-70 mt-2 shadow-md group active:scale-[0.98]"
              style={{ background: isLoading ? '#2d6b70' : PRIMARY }}
              onMouseEnter={e => { if (!isLoading) e.currentTarget.style.background = PRIMARY_DARK; }}
              onMouseLeave={e => { if (!isLoading) e.currentTarget.style.background = PRIMARY; }}
            >
              {isLoading ? (
                <><span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> CREATING ACCOUNT...</>
              ) : (
                <>CREATE PATIENT ACCOUNT <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></>
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 mb-2">Already have a patient account?</p>
            <button
              onClick={() => setActiveTab('login')}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] cursor-pointer"
              style={{ color: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.color = '#0F172A'}
              onMouseLeave={e => e.currentTarget.style.color = PRIMARY}
            >
              SIGN IN TO PORTAL <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Footer line */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[9px] font-mono tracking-[0.2em] text-slate-400 uppercase">
          <span className="w-5 h-[1px] bg-slate-300" />
          <span>PEOPLE</span><span className="text-slate-300">|</span>
          <span>SCIENCE</span><span className="text-slate-300">|</span>
          <span>A HEALTHIER TOMORROW</span>
          <span className="w-5 h-[1px] bg-slate-300" />
        </div>
      </div>
    </div>
  );
};

export default PatientRegister;
