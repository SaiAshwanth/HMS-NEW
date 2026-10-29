import React, { useState, useMemo, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../../../axios/axios';
import { 
  UserPlus, X, Users, HeartPulse, ShieldCheck, 
  CheckCircle2, AlertCircle, ArrowLeft, Home, ArrowRight, FileText, CheckCircle
} from 'lucide-react';

const TEAL = '#0D9488';
const TEAL_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

import { PatientContext } from '../context/PatientContext';

const PatientRegister = ({ onClose, isStandalone = false }) => {
  const navigate = useNavigate();
  const patientCtx = useContext(PatientContext);
  const setActiveTab = patientCtx?.setActiveTab;

  const [formData, setFormData] = useState({
    // Section 1: Personal Details
    fullName: '',
    gender: 'Male',
    dob: '1995-05-10',
    phone: '',
    email: '',
    address: '',
    height: '',
    weight: '',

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
  const [fieldErrors, setFieldErrors] = useState({});
  const [registeredData, setRegisteredData] = useState(null);
  const [countdown, setCountdown] = useState(5);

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

  // Handle countdown redirect on success
  useEffect(() => {
    if (!registeredData) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleProceedToLogin();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [registeredData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      
      // Auto-generate suggested username if name changes and username is empty/matching previous suggestion
      if (name === 'fullName' && (!prev.username || prev.username === prev.fullName.toLowerCase().replace(/[^a-z0-9]/g, '.'))) {
        updated.username = value.toLowerCase().trim().replace(/[^a-z0-9]/g, '.');
      }
      return updated;
    });

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleProceedToLogin = () => {
    if (onClose) {
      onClose();
    }
    if (setActiveTab) {
      setActiveTab('login');
    }
    navigate('/login');
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (setActiveTab) {
      setActiveTab('login');
    } else {
      navigate('/login');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const errors = {};

    const todayStr = new Date().toISOString().split('T')[0];

    // Client-side Validations
    if (!formData.fullName.trim()) {
      errors.fullName = 'Patient full name is required.';
    } else if (formData.fullName.trim().length > 150) {
      errors.fullName = 'Full name cannot exceed 150 characters.';
    }

    if (!formData.gender) {
      errors.gender = 'Please select a gender.';
    }

    if (!formData.dob) {
      errors.dob = 'Please select Date of Birth.';
    } else if (formData.dob > todayStr) {
      errors.dob = 'Date of birth cannot be in the future.';
    }

    if (!formData.phone.trim()) {
      errors.phone = 'Contact phone number is required.';
    }

    if (!formData.address.trim()) {
      errors.address = 'Residential address is required.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.relativeName.trim()) {
      errors.relativeName = 'Accompanying relative / attendant name is required.';
    }

    if (!formData.relativePhone.trim()) {
      errors.relativePhone = 'Relative contact phone number is required.';
    }

    if (!formData.username.trim()) {
      errors.username = 'Username is required.';
    } else if (formData.username.trim().length < 3 || formData.username.trim().length > 50) {
      errors.username = 'Username must be between 3 and 50 characters.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 6 || formData.password.length > 128) {
      errors.password = 'Password must be between 6 and 128 characters.';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg('Please correct the errors before submitting.');
      return;
    }

    setIsLoading(true);

    try {
      // Build documented API registration payload
      const payload = {
        username: formData.username.trim(),
        password: formData.password,
        email: formData.email.trim(),
        fullName: formData.fullName.trim(),
        gender: formData.gender,
        dateOfBirth: formData.dob,
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        relativeName: formData.relativeName.trim(),
        relativeRelationship: formData.relationship,
        relativePhone: formData.relativePhone.trim(),
      };

      // Optional fields
      if (formData.bloodGroup && formData.bloodGroup !== '-- Leave Optional / Not Tested --') {
        payload.bloodGroup = formData.bloodGroup;
      }
      if (formData.allergies && formData.allergies.trim()) {
        payload.allergies = formData.allergies.trim();
      }
      if (formData.height) {
        const h = Number(String(formData.height).replace(/[^0-9.]/g, ''));
        if (!isNaN(h) && h > 0) payload.height = h;
      }
      if (formData.weight) {
        const w = Number(String(formData.weight).replace(/[^0-9.]/g, ''));
        if (!isNaN(w) && w > 0) payload.weight = w;
      }
      if (formData.department && formData.department.trim()) {
        payload.department = formData.department.trim();
      }
      if (formData.attendingDoctor) {
        const parsedDocId = Number(formData.attendingDoctor);
        if (!isNaN(parsedDocId) && parsedDocId > 0) {
          payload.doctorId = parsedDocId;
        }
      }
      if (formData.admissionType && formData.admissionType.trim()) {
        payload.admissionType = formData.admissionType.trim();
      }
      if (formData.chiefComplaint && formData.chiefComplaint.trim()) {
        payload.chiefComplaint = formData.chiefComplaint.trim();
      }

      // Public registration: explicitly send NO authorization header
      const response = await axiosInstance.post(
        '/patient-auth/register',
        payload,
        { skipAuth: true }
      );

      const data = response.data?.data || response.data;
      setRegisteredData(data);
    } catch (error) {
      const status = error.response?.status;
      const data = error.response?.data;
      const message = data?.message || error.networkDiagnostic || error.message || 'Registration failed.';

      if (status === 409) {
        // Username, email, or phone duplicate error
        setErrorMsg(message);
        const lowerMsg = message.toLowerCase();
        if (lowerMsg.includes('username')) {
          setFieldErrors((prev) => ({ ...prev, username: message }));
        } else if (lowerMsg.includes('email')) {
          setFieldErrors((prev) => ({ ...prev, email: message }));
        } else if (lowerMsg.includes('phone')) {
          setFieldErrors((prev) => ({ ...prev, phone: message }));
        }
      } else if (status === 422 && Array.isArray(data?.errors)) {
        // Field-level validation errors
        const mappedErrors = {};
        data.errors.forEach((err) => {
          if (err.field) {
            mappedErrors[err.field] = err.message;
          }
        });
        setFieldErrors(mappedErrors);
        setErrorMsg(data.message || 'Validation failed. Please verify the highlighted fields.');
      } else {
        setErrorMsg(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const inputCls = (field) =>
    `w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-teal-500/20 outline-none transition-all ${
      fieldErrors[field]
        ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
        : 'border-slate-200 focus:border-teal-500'
    }`;

  const selectCls = (field) =>
    `w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-teal-500/20 outline-none transition-all cursor-pointer ${
      fieldErrors[field]
        ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
        : 'border-slate-200 focus:border-teal-500'
    }`;

  const labelCls = "block text-xs font-bold text-slate-700 mb-1.5";

  return (
    <div 
      className={`min-h-screen w-full flex items-center justify-center p-3 sm:p-5 md:p-8 ${
        isStandalone ? 'bg-slate-900/40 backdrop-blur-xs pt-24' : 'bg-slate-900/60 backdrop-blur-sm'
      }`}
      style={{ fontFamily: ff }}
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* ── HEADER ── */}
        <div className="bg-[#0B132B] px-4 sm:px-6 py-3.5 sm:py-5 flex items-center justify-between text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 pr-2">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-inner shrink-0">
              <UserPlus className="w-5 h-5" strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-white leading-tight truncate">
                Patient Registration · Lunar Hospitals
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 font-normal mt-0.5 truncate">
                Official Clinical Intake & EHR Account Enrollment
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold transition-all border border-slate-700 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden xs:inline sm:inline">Back to Home</span>
            </button>
            <button 
              type="button"
              onClick={handleClose}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all cursor-pointer"
              aria-label="Close Registration"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── SUCCESS STATE VIEW ── */}
        {registeredData ? (
          <div className="p-6 sm:p-10 space-y-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-teal-50 border-2 border-teal-500 text-teal-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                Patient Registration Successful!
              </h3>
              <p className="text-sm text-slate-600 max-w-lg mx-auto mt-2">
                Your medical record account has been registered with Lunar Hospitals EHR. 
                Please note your identifiers below before logging into the patient portal.
              </p>
            </div>

            {/* Returned Backend Identifiers Grid */}
            <div className="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left">
              <div className="p-3 bg-white border border-teal-200 rounded-xl">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-teal-800 block">
                  Patient MRN
                </span>
                <span className="text-base font-extrabold text-slate-900 font-mono mt-0.5 block truncate">
                  {registeredData.PatientMRN || 'LH-RECORD'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Medical Record No.</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-600 block">
                  Patient ID
                </span>
                <span className="text-base font-extrabold text-slate-900 font-mono mt-0.5 block truncate">
                  {registeredData.PatientId || 'PAT-ID'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Core Patient Entity</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-600 block">
                  User ID
                </span>
                <span className="text-base font-extrabold text-slate-900 font-mono mt-0.5 block truncate">
                  {registeredData.UserId || 'USER-ID'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Auth System Account</span>
              </div>
            </div>

            {registeredData.Username && (
              <p className="text-xs text-slate-500 font-mono">
                Portal Username: <strong className="text-teal-800 font-semibold">{registeredData.Username}</strong>
              </p>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleProceedToLogin}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm transition-all shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Proceed to Patient Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Automatically redirecting to login in <span className="font-bold text-teal-700">{countdown}</span> seconds...
            </p>
          </div>
        ) : (
          /* ── FORM CONTENT ── */
          <form onSubmit={handleSubmit} className="p-4 sm:p-7 md:p-8 space-y-5 sm:space-y-7 max-h-[calc(88vh-70px)] overflow-y-auto">
            
            {/* Error Banner */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{errorMsg}</span>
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
                      className={inputCls('fullName')}
                    />
                    {fieldErrors.fullName && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div className="sm:col-span-4">
                    <label className={labelCls}>
                      Gender <span className="text-rose-500">*</span>
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className={selectCls('gender')}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {fieldErrors.gender && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.gender}</p>
                    )}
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
                      max={new Date().toISOString().split('T')[0]}
                      value={formData.dob}
                      onChange={handleChange}
                      className={inputCls('dob')}
                    />
                    {fieldErrors.dob ? (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.dob}</p>
                    ) : calculatedAge !== null && (
                      <p className="text-[11px] font-medium text-slate-500 mt-1">
                        Calculated Age: <span className="text-slate-800 font-semibold">{calculatedAge} years</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelCls}>
                      Contact Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. 9000000011"
                      className={inputCls('phone')}
                    />
                    {fieldErrors.phone && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelCls}>
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="patient@gmail.com"
                      className={inputCls('email')}
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                {/* Row 3: Residential Address */}
                <div>
                  <label className={labelCls}>
                    Residential Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="#142, 12th Main, Indiranagar, Bengaluru, Karnataka 560038"
                    className={inputCls('address')}
                  />
                  {fieldErrors.address && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.address}</p>
                  )}
                </div>

                {/* Row 4: Height & Weight (Optional) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Height (cm) <span className="text-slate-400 font-normal">(Optional)</span></label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      placeholder="e.g. 172"
                      className={inputCls('height')}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Weight (kg) <span className="text-slate-400 font-normal">(Optional)</span></label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      placeholder="e.g. 68"
                      className={inputCls('weight')}
                    />
                  </div>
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
                  Mandatory Hospital Triage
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
                    className={inputCls('relativeName')}
                  />
                  {fieldErrors.relativeName && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.relativeName}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Relationship to Patient <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleChange}
                    className={selectCls('relationship')}
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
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
                    Relative Phone <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="relativePhone"
                    required
                    value={formData.relativePhone}
                    onChange={handleChange}
                    placeholder="e.g. 9000000012"
                    className={inputCls('relativePhone')}
                  />
                  {fieldErrors.relativePhone && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.relativePhone}</p>
                  )}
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
                        className={selectCls('bloodGroup')}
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
                      Can be confirmed at Lunar Hospitals Pathology Lab.
                    </p>
                  </div>

                  {/* Department / Speciality */}
                  <div className="sm:col-span-4 flex flex-col justify-start">
                    <label className={labelCls}>Department / Speciality</label>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className={selectCls('department')}
                    >
                      <option value="General Internal Medicine">General Internal Medicine</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology & Neurosurgery">Neurology & Neurosurgery</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Oncology">Oncology</option>
                      <option value="Emergency & Trauma Care">Emergency & Trauma Care</option>
                    </select>
                  </div>

                  {/* Attending Doctor */}
                  <div className="sm:col-span-4 flex flex-col justify-start">
                    <label className={labelCls}>Attending Doctor (Optional)</label>
                    <select
                      name="attendingDoctor"
                      value={formData.attendingDoctor}
                      onChange={handleChange}
                      className={selectCls('attendingDoctor')}
                    >
                      <option value="">-- Assign Doctor (or leave for triage) --</option>
                      <option value="Dr. James Sterling">Dr. James Sterling (Internal Medicine)</option>
                      <option value="Dr. Marcus Vance">Dr. Marcus Vance (Cardiology)</option>
                      <option value="Dr. Sophia Chen">Dr. Sophia Chen (Neurology)</option>
                      <option value="Dr. Aris Thorne">Dr. Aris Thorne (Orthopedics)</option>
                    </select>
                  </div>
                </div>

                {/* Admission Type */}
                <div>
                  <label className={labelCls}>Admission Type</label>
                  <select
                    name="admissionType"
                    value={formData.admissionType}
                    onChange={handleChange}
                    className={selectCls('admissionType')}
                  >
                    <option value="Outpatient (OPD)">Outpatient (OPD)</option>
                    <option value="Inpatient (IPD)">Inpatient (IPD)</option>
                    <option value="Emergency / Acute Triage">Emergency / Acute Triage</option>
                  </select>
                </div>

                {/* Chief Clinical Complaint */}
                <div>
                  <label className={labelCls}>Chief Clinical Complaint (Optional)</label>
                  <textarea
                    name="chiefComplaint"
                    rows={2}
                    value={formData.chiefComplaint}
                    onChange={handleChange}
                    placeholder="Primary clinical symptoms, duration, acute triage severity..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all resize-none"
                  />
                </div>

                {/* Known Drug Allergies */}
                <div>
                  <label className={labelCls}>Known Drug Allergies (Optional)</label>
                  <input
                    type="text"
                    name="allergies"
                    value={formData.allergies}
                    onChange={handleChange}
                    placeholder="e.g. Penicillin, Paracetamol, Latex (or leave empty)"
                    className={inputCls('allergies')}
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
                    minLength={3}
                    maxLength={50}
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="e.g. ramesh.sharma"
                    className={inputCls('username')}
                  />
                  {fieldErrors.username && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.username}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    maxLength={128}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    className={inputCls('password')}
                  />
                  {fieldErrors.password && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.password}</p>
                  )}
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
                    className={inputCls('confirmPassword')}
                  />
                  {fieldErrors.confirmPassword && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-2">
                These credentials create your secure patient portal account for Lunar Hospitals.
              </p>
            </div>

            {/* ── MODAL FOOTER BUTTONS ── */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-teal-700 font-semibold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5 text-teal-600" />
                <span>Back to Home</span>
              </button>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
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
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm transition-all shadow-sm hover:shadow active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 text-center"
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
        )}
      </div>
    </div>
  );
};

export default PatientRegister;
