import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { 
  UserPlus, X, Users, HeartPulse, ShieldCheck, 
  CheckCircle2, AlertCircle, CheckCircle, ArrowLeft, Home
} from 'lucide-react';

const TEAL = '#0D9488';
const TEAL_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

const PatientRegister = ({ onClose }) => {
  const { registerUser, setActiveTab } = usePatient();

  const [formData, setFormData] = useState({
    // Section 1: Personal Details
    fullName: '',
    gender: 'Male',
    dob: '1990-01-01',
    phone: '',
    email: '',
    address: '',

    // Section 2: Relative / Attendant Details
    relativeName: '',
    relationship: 'Spouse',
    relativePhone: '',

    // Section 3: Clinical Intake
    bloodGroup: '',
    department: 'General Internal Medicine',
    attendingDoctor: '',
    admissionType: 'Outpatient (OPD)',
    chiefComplaint: '',
    allergies: '',

    // Section 4: Login Credentials
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  // Dynamic Age Calculation from DOB
  const calculatedAge = useMemo(() => {
    if (!formData.dob) return null;
    const birthDate = new Date(formData.dob);
    if (isNaN(birthDate.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : null;
  }, [formData.dob]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      
      // Auto-generate suggested username if name changes and username is empty/matching previous
      if (name === 'fullName' && (!prev.username || prev.username === prev.fullName.toLowerCase().replace(/[^a-z0-9]/g, '.'))) {
        updated.username = value.toLowerCase().trim().replace(/[^a-z0-9]/g, '.');
      }
      return updated;
    });
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setActiveTab('login');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Validations
    if (!formData.fullName.trim()) {
      setErrorMsg('Please enter patient Full Name.');
      return;
    }
    if (!formData.dob) {
      setErrorMsg('Please select Date of Birth.');
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg('Please enter Contact Phone Number.');
      return;
    }
    if (!formData.relativeName.trim()) {
      setErrorMsg('Please enter Accompanying Relative Name.');
      return;
    }
    if (!formData.relativePhone.trim()) {
      setErrorMsg('Please enter Relative Phone Number.');
      return;
    }
    if (!formData.chiefComplaint.trim()) {
      setErrorMsg('Please describe the Chief Clinical Complaint.');
      return;
    }
    if (!formData.username.trim()) {
      setErrorMsg('Please enter a username for patient portal access.');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg(true);

      const allergiesList = formData.allergies
        ? formData.allergies.split(',').map((a) => a.trim()).filter((a) => a && a.toLowerCase() !== 'none')
        : [];

      registerUser({
        fullName: formData.fullName,
        email: formData.email || `${formData.username}@lunarhealth.org`,
        phone: formData.phone.startsWith('+91') ? formData.phone : `+91 ${formData.phone}`,
        dob: formData.dob,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup || 'Not Tested',
        department: formData.department,
        attendingDoctor: formData.attendingDoctor || 'On-Duty Triage Lead',
        admissionType: formData.admissionType,
        chiefComplaint: formData.chiefComplaint,
        address: formData.address || '#142, 12th Main, Indiranagar, Bengaluru, Karnataka 560038',
        emergencyContact: {
          name: formData.relativeName,
          relation: formData.relationship,
          phone: formData.relativePhone.startsWith('+91') ? formData.relativePhone : `+91 ${formData.relativePhone}`,
        },
        allergies: allergiesList,
        username: formData.username,
      });
    }, 900);
  };

  const inputCls = "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all";
  const selectCls = "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all cursor-pointer";
  const labelCls = "block text-xs font-bold text-slate-700 mb-1.5";

  return (
    <div 
      className="min-h-screen w-full bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 md:p-8"
      style={{ fontFamily: ff }}
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* ── MODAL HEADER ── */}
        <div className="bg-[#0B132B] px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-white border-b border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-inner shrink-0">
              <UserPlus className="w-5 h-5" strokeWidth={2.4} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                Patient Registration · Lunar Hospitals
              </h2>
              <p className="text-xs text-slate-300 font-normal mt-0.5">
                Super Admin Clinical Intake Console (India Facility)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold transition-all border border-slate-700 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-teal-400" />
              <span>Back to Home</span>
            </button>
            <button 
              type="button"
              onClick={handleClose}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all cursor-pointer"
              aria-label="Close Registration"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── FORM CONTENT ── */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 md:p-8 space-y-7 max-h-[calc(88vh-80px)] overflow-y-auto">
          
          {/* Error / Success Banners */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-teal-600 shrink-0" />
              <span>Patient registered successfully in Lunar Hospitals Core EHR!</span>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════
              SECTION 1: PATIENT PERSONAL DETAILS
          ══════════════════════════════════════════════════════════════════ */}
          <div>
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-700 uppercase tracking-wide mb-4">
              <span className="w-2 h-2 rounded-full bg-teal-600"></span>
              1. PATIENT PERSONAL DETAILS
            </div>

            <div className="space-y-4">
              {/* Row 1: Full Name & Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8">
                  <label className={labelCls}>
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Ramesh K. Sharma"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className={labelCls}>
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={selectCls}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Date of Birth, Phone, Email */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>
                    Date of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="dob"
                    required
                    value={formData.dob}
                    onChange={handleChange}
                    className={inputCls}
                  />
                  {calculatedAge !== null && (
                    <p className="text-[11px] font-medium text-slate-500 mt-1">
                      Calculated Age: <span className="text-slate-800 font-semibold">{calculatedAge} years</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Contact Phone Number (+91) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="patient@gmail.com"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Row 3: Residential Address */}
              <div>
                <label className={labelCls}>
                  Residential Address (India)
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="#142, 12th Main, Indiranagar, Bengaluru, Karnataka 560038"
                  className={inputCls}
                />
              </div>
            </div>
          </div>


          {/* ══════════════════════════════════════════════════════════════════
              SECTION 2: ACCOMPANYING RELATIVE / ATTENDANT DETAILS
          ══════════════════════════════════════════════════════════════════ */}
          <div className="rounded-2xl border border-teal-100 bg-teal-50/25 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-100/70 pb-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 uppercase tracking-wide">
                <Users className="w-4 h-4 text-teal-600" />
                2. ACCOMPANYING RELATIVE / ATTENDANT DETAILS
              </div>
              <span className="text-[11px] font-semibold text-teal-700 bg-teal-100/70 px-2.5 py-0.5 rounded-full border border-teal-200/60">
                Lunar Hospitals Mandatory Triage
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>
                  Relative Person Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="relativeName"
                  required
                  value={formData.relativeName}
                  onChange={handleChange}
                  placeholder="e.g. Sunita Sharma"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Relationship to Patient <span className="text-rose-500">*</span>
                </label>
                <select
                  name="relationship"
                  value={formData.relationship}
                  onChange={handleChange}
                  className={selectCls}
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Child">Child</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Relative">Relative</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>
                  Relative Phone (+91) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  name="relativePhone"
                  required
                  value={formData.relativePhone}
                  onChange={handleChange}
                  placeholder="+91"
                  className={inputCls}
                />
              </div>
            </div>
          </div>


          {/* ══════════════════════════════════════════════════════════════════
              SECTION 3: CLINICAL INTAKE & BLOOD GROUP
          ══════════════════════════════════════════════════════════════════ */}
          <div>
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-700 uppercase tracking-wide mb-4">
              <HeartPulse className="w-4 h-4 text-teal-600" />
              3. CLINICAL INTAKE & BLOOD GROUP
            </div>

            <div className="space-y-4">
              {/* Row 1: Blood Group (Card), Department, Attending Doctor */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                
                {/* Blood Group with Optional Card Style */}
                <div className="sm:col-span-4 bg-amber-50/40 border border-amber-200/70 rounded-xl p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800">Blood Group</span>
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100/90 px-1.5 py-0.5 rounded">
                        OPTIONAL
                      </span>
                    </div>
                    <select
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleChange}
                      className={selectCls}
                    >
                      <option value="">-- Leave Optional / Not Tested --</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-2 leading-tight">
                    Can be screened at Lunar Hospitals Pathology Lab.
                  </p>
                </div>

                {/* Department / Speciality */}
                <div className="sm:col-span-4 flex flex-col justify-start">
                  <label className={labelCls}>
                    Department / Speciality <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className={selectCls}
                  >
                    <option value="General Internal Medicine">General Internal Medicine</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Oncology">Oncology</option>
                    <option value="Emergency & Trauma Care">Emergency & Trauma Care</option>
                    <option value="Gastroenterology">Gastroenterology</option>
                    <option value="Pulmonology">Pulmonology</option>
                    <option value="Nephrology">Nephrology</option>
                  </select>
                </div>

                {/* Attending Doctor */}
                <div className="sm:col-span-4 flex flex-col justify-start">
                  <label className={labelCls}>
                    Attending Doctor
                  </label>
                  <select
                    name="attendingDoctor"
                    value={formData.attendingDoctor}
                    onChange={handleChange}
                    className={selectCls}
                  >
                    <option value="">-- Assign Doctor (or leave for triage) --</option>
                    <option value="Dr. James Sterling">Dr. James Sterling (Internal Medicine)</option>
                    <option value="Dr. Marcus Vance">Dr. Marcus Vance (Cardiology)</option>
                    <option value="Dr. Sophia Chen">Dr. Sophia Chen (Neurology)</option>
                    <option value="Dr. Aris Thorne">Dr. Aris Thorne (Orthopedics)</option>
                    <option value="Dr. Elena Rostova">Dr. Elena Rostova (Dermatology)</option>
                    <option value="Dr. Rajesh Mehra">Dr. Rajesh Mehra (Robotic Surgery)</option>
                    <option value="Dr. Priya Sharma">Dr. Priya Sharma (Pediatrics)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Admission Type */}
              <div>
                <label className={labelCls}>
                  Admission Type <span className="text-rose-500">*</span>
                </label>
                <select
                  name="admissionType"
                  value={formData.admissionType}
                  onChange={handleChange}
                  className={selectCls}
                >
                  <option value="Outpatient (OPD)">Outpatient (OPD)</option>
                  <option value="Inpatient (IPD)">Inpatient (IPD)</option>
                  <option value="Emergency / Acute Triage">Emergency / Acute Triage</option>
                  <option value="Day Care Surgery">Day Care Surgery</option>
                </select>
              </div>

              {/* Row 3: Chief Clinical Complaint */}
              <div>
                <label className={labelCls}>
                  Chief Clinical Complaint <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="chiefComplaint"
                  required
                  rows={3}
                  value={formData.chiefComplaint}
                  onChange={handleChange}
                  placeholder="Primary clinical symptoms, duration, acute triage severity..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all resize-none"
                />
              </div>

              {/* Row 4: Known Drug Allergies / Sensitivities */}
              <div>
                <label className={labelCls}>
                  Known Drug Allergies / Sensitivities
                </label>
                <input
                  type="text"
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleChange}
                  placeholder="e.g. Penicillin, Paracetamol, Late-x (or type 'None')"
                  className={inputCls}
                />
              </div>
            </div>
          </div>


          {/* ══════════════════════════════════════════════════════════════════
              SECTION 4: PATIENT PORTAL LOGIN CREDENTIALS
          ══════════════════════════════════════════════════════════════════ */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 uppercase tracking-wide border-b border-slate-200/60 pb-2.5">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              4. PATIENT PORTAL LOGIN CREDENTIALS
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="e.g. ramesh.sharma"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className={inputCls}
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              These credentials create the patient's login for the patient portal (same username/password they'll use at /login).
            </p>
          </div>

          {/* ── MODAL FOOTER BUTTONS ── */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-teal-700 font-semibold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5 text-teal-600" />
              <span>Back to Home</span>
            </button>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors cursor-pointer text-center"
              >
                Cancel
              </button>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm transition-all shadow-sm hover:shadow active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  <span>Registering Patient...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Register Patient at Lunar Hospitals</span>
                </>
              )}
            </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default PatientRegister;
