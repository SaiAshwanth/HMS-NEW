import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../../../axios/axios';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import {
  User, UserPlus, X, Users, HeartPulse, ShieldCheck,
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
    dob: '',
    phone: '',
    email: '',
    address: '',

    // Section 2: Relative / Attendant Details
    relativeName: '',
    relationship: 'Spouse',
    relativePhone: '',

    // Section 3: Clinical Intake
    bloodGroup: '',
    department: '',
    attendingDoctor: '',
    admissionType: 'Outpatient (OPD)',
    chiefComplaint: '',
    allergies: '',

    // Section 4: Login Credentials
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [usernameMsg, setUsernameMsg] = useState('');
  const [usernameTaken, setUsernameTaken] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [duplicatePatientError, setDuplicatePatientError] = useState('');
  const [isCheckingDuplicatePatient, setIsCheckingDuplicatePatient] = useState(false);

  useEffect(() => {
    const trimmed = (formData.username || '').trim();
    if (trimmed.length < 3) {
      setUsernameMsg('');
      setUsernameTaken(false);
      setIsCheckingUsername(false);
      return;
    }

    setIsCheckingUsername(true);
    const t = setTimeout(async () => {
      try {
        const r = await axiosInstance.get('/patient-auth/username-available', {
          params: { username: trimmed },
          skipAuth: true,
        });
        const isAvail = Boolean(r.data?.data?.available);
        setUsernameMsg(isAvail ? 'Username is available.' : (r.data?.message || 'Username already exists.'));
        setUsernameTaken(!isAvail);
      } catch (err) {
        if (err.response?.status === 422) {
          setUsernameMsg('');
          setUsernameTaken(false);
        } else {
          const msg = err.response?.data?.message || 'Username already exists.';
          setUsernameMsg(msg);
          setUsernameTaken(true);
        }
      } finally {
        setIsCheckingUsername(false);
      }
    }, 500);

    return () => clearTimeout(t);
  }, [formData.username]);

  // Debounce check for duplicate patient (Same phone + same name)
  useEffect(() => {
    const trimmedName = (formData.fullName || '').trim().toLowerCase();
    const cleanDigits = (formData.phone || '').replace(/\D/g, '').slice(-10);

    if (trimmedName.length < 2 || cleanDigits.length !== 10) {
      setDuplicatePatientError('');
      setIsCheckingDuplicatePatient(false);
      return;
    }

    setIsCheckingDuplicatePatient(true);
    const timer = setTimeout(() => {
      try {
        let knownPatients = [];
        try {
          const stored = localStorage.getItem('lunar_patients_v2');
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) knownPatients = parsed;
          }
        } catch {}

        const isDuplicate = knownPatients.some((p) => {
          if (!p) return false;
          const pPhone = String(p.phone || p.Phone || p.mobile || p.contactNumber || '').replace(/\D/g, '').slice(-10);
          if (pPhone !== cleanDigits) return false;

          const pFullName = String(p.fullName || p.FullName || p.name || `${p.firstName || ''} ${p.lastName || ''}`).trim().toLowerCase();
          const pFirst = String(p.firstName || p.FirstName || pFullName.split(' ')[0] || '').trim().toLowerCase();

          if (pFullName === trimmedName || pFirst === trimmedName.split(' ')[0]) {
            return true;
          }
          return false;
        });

        if (isDuplicate) {
          const duplicateMsg = 'A patient with this name and phone number already exists.';
          setDuplicatePatientError(duplicateMsg);
          setFieldErrors((prev) => ({
            ...prev,
            fullName: duplicateMsg,
            phone: duplicateMsg,
          }));
        } else {
          setDuplicatePatientError('');
          setFieldErrors((prev) => {
            const next = { ...prev };
            if (next.fullName === 'A patient with this name and phone number already exists.') delete next.fullName;
            if (next.phone === 'A patient with this name and phone number already exists.') delete next.phone;
            return next;
          });
        }
      } finally {
        setIsCheckingDuplicatePatient(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.fullName, formData.phone]);

  const [specialityOptions, setSpecialityOptions] = useState([
    'General Internal Medicine',
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Dermatology',
    'Pediatrics',
    'Oncology',
    'Emergency & Trauma Care',
    'Gastroenterology',
    'Pulmonology',
    'Nephrology',
  ]);
  const [doctorsList, setDoctorsList] = useState([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);

  const dedupe = (list) => [...new Map((list || []).map((d) => [String(d.id), d])).values()];

  const formatDoctorList = (rawList) => {
    if (!Array.isArray(rawList)) return [];
    return dedupe(rawList)
      .map((d) => {
        const id = String(d.id || d.doctorId || d.DoctorId || '');
        const name = d.first_name || d.last_name
          ? `Dr. ${[d.first_name, d.last_name].filter(Boolean).join(' ')}`
          : (d.name || d.fullName || d.FullName || `Dr. ${id}`);
        const specialization = d.specialization || d.specialty || d.department || '';
        return {
          id,
          name,
          specialization,
          first_name: d.first_name || '',
          last_name: d.last_name || '',
          consultationFee: d.consultation_fee || d.consultationFee || null,
        };
      })
      .filter((d) => d.id);
  };

  useEffect(() => {
    let isMounted = true;
    const loadSpecsAndDoctors = async () => {
      try {
        const specRes = await axiosInstance.get('/doctors/specializations', { skipAuth: true });
        const rawSpecs = specRes.data?.data || specRes.data || [];
        if (Array.isArray(rawSpecs) && rawSpecs.length > 0) {
          const specs = rawSpecs
            .map((s) => (typeof s === 'string' ? s : s?.specialization || s?.name || s?.specialty || ''))
            .filter(Boolean);
          if (specs.length > 0 && isMounted) {
            setSpecialityOptions(specs);
          }
        }
      } catch (err) {
        console.warn('Could not load /doctors/specializations:', err.message);
      }

      try {
        if (isMounted) setIsLoadingDoctors(true);
        const docRes = await axiosInstance.get('/doctors', { skipAuth: true });
        const rawDocs = docRes.data?.data || docRes.data || [];
        const formatted = formatDoctorList(rawDocs);
        if (isMounted && formatted.length > 0) {
          setDoctorsList(formatted);
        }
      } catch (err) {
        console.warn('Could not load /doctors:', err.message);
      } finally {
        if (isMounted) setIsLoadingDoctors(false);
      }
    };

    loadSpecsAndDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleDepartmentChange = async (e) => {
    const spec = e.target.value;
    setFormData((prev) => ({ ...prev, department: spec, attendingDoctor: '' }));

    if (!spec) {
      try {
        setIsLoadingDoctors(true);
        const r = await axiosInstance.get('/doctors', { skipAuth: true });
        setDoctorsList(formatDoctorList(r.data?.data || r.data || []));
      } catch (err) {
        console.warn('Could not reload all doctors:', err.message);
      } finally {
        setIsLoadingDoctors(false);
      }
      return;
    }

    try {
      setIsLoadingDoctors(true);
      const r = await axiosInstance.get('/doctors', {
        params: { specialization: spec },
        skipAuth: true,
      });
      setDoctorsList(formatDoctorList(r.data?.data || r.data || []));
    } catch (err) {
      console.warn('Could not reload doctors for speciality:', err.message);
    } finally {
      setIsLoadingDoctors(false);
    }
  };

  const handleDoctorChange = (e) => {
    const docId = e.target.value;
    setFormData((prev) => {
      const updated = { ...prev, attendingDoctor: docId };
      if (!docId) return updated;
      const d = doctorsList.find((x) => String(x.id) === String(docId));
      if (d?.specialization) {
        updated.department = d.specialization;
      }
      return updated;
    });
  };

  useEffect(() => {
    const trimmed = (formData.username || '').trim();
    if (trimmed.length < 3) {
      setUsernameMsg('');
      setUsernameTaken(false);
      setIsCheckingUsername(false);
      return;
    }

    setIsCheckingUsername(true);
    const t = setTimeout(async () => {
      try {
        const r = await axiosInstance.get('/patient-auth/username-available', {
          params: { username: trimmed },
          skipAuth: true,
        });
        const isAvail = Boolean(r.data?.data?.available);
        setUsernameMsg(isAvail ? 'Username is available.' : (r.data?.message || 'Username already exists.'));
        setUsernameTaken(!isAvail);
      } catch (err) {
        if (err.response?.status === 422) {
          setUsernameMsg('');
          setUsernameTaken(false);
        } else {
          const msg = err.response?.data?.message || 'Username already exists.';
          setUsernameMsg(msg);
          setUsernameTaken(true);
        }
      } finally {
        setIsCheckingUsername(false);
      }
    }, 500);

    return () => clearTimeout(t);
  }, [formData.username]);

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

  // Comprehensive single-field validator
  const validateSingleField = (name, rawValue, currentData = formData) => {
    const val = typeof rawValue === 'string' ? rawValue.trim() : rawValue;
    const todayStr = new Date().toISOString().split('T')[0];

    switch (name) {
      case 'fullName': {
        if (!val) return 'Full name is required.';
        if (/\d/.test(rawValue)) return 'Name cannot contain numbers.';
        if (!/^[a-zA-Z\s'-]+$/.test(rawValue)) {
          return 'Name must contain only alphabetic characters, spaces, hyphens, or apostrophes.';
        }
        if (val.length < 2) return 'Full name must be at least 2 characters.';
        if (val.length > 150) return 'Full name must not exceed 150 characters.';
        return '';
      }

      case 'gender': {
        if (!val) return 'Please select a gender.';
        return '';
      }

      case 'dob':
      case 'dateOfBirth': {
        if (!val) return 'Date of birth is required.';
        const birthDate = new Date(val);
        if (isNaN(birthDate.getTime())) return 'Please enter a valid date of birth.';
        if (val > todayStr) return 'Date of birth cannot be in the future.';
        if (birthDate.getFullYear() < 1900) return 'Please enter a realistic date of birth.';
        return '';
      }

      case 'phone': {
        if (!val) return 'Phone number is required.';
        if (!/^\d{10}$/.test(val)) return 'Phone number must be exactly 10 digits.';
        return '';
      }

      case 'email': {
        if (!val) return 'Email address is required.';
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(val)) return 'Please enter a valid email address.';
        return '';
      }

      case 'address': {
        if (!val) return 'Residential address is required.';
        if (val.length < 5) return 'Please enter a complete address (minimum 5 characters).';
        if (val.length > 250) return 'Address must not exceed 250 characters.';
        return '';
      }

      case 'relativeName': {
        if (!val) return 'Accompanying relative / attendant name is required.';
        if (/\d/.test(rawValue)) return 'Name cannot contain numbers.';
        if (!/^[a-zA-Z\s'-]+$/.test(rawValue)) {
          return 'Name must contain only alphabetic characters, spaces, hyphens, or apostrophes.';
        }
        if (val.length < 2) return 'Relative name must be at least 2 characters.';
        if (val.length > 150) return 'Relative name must not exceed 150 characters.';
        return '';
      }

      case 'relationship':
      case 'relativeRelationship': {
        if (!val) return 'Relationship to patient is required.';
        return '';
      }

      case 'relativePhone': {
        if (!val) return 'Relative phone number is required.';
        if (!/^\d{10}$/.test(val)) return 'Phone number must be exactly 10 digits.';
        return '';
      }

      case 'bloodGroup': {
        if (!val) return 'Blood group is required.';
        return '';
      }

      case 'username': {
        if (!val) return 'Username is required.';
        if (val.length < 3 || val.length > 50) return 'Username must be between 3 and 50 characters.';
        if (!/^[a-zA-Z0-9._-]+$/.test(val)) {
          return 'Username can only contain letters, numbers, dots, hyphens, and underscores.';
        }
        return '';
      }

      case 'password': {
        if (!rawValue) return 'Password is required.';
        if (rawValue.length < 8) return 'Password must be at least 8 characters.';
        if (rawValue.length > 128) return 'Password cannot exceed 128 characters.';
        return '';
      }

      case 'confirmPassword': {
        if (!rawValue) return 'Please confirm your password.';
        if (rawValue !== currentData.password) return 'Passwords do not match.';
        return '';
      }

      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    // Phone numbers: strictly allow only numeric digits (0–9), maximum 10 digits
    if (name === 'phone' || name === 'relativePhone') {
      processedValue = value.replace(/\D/g, '').slice(0, 10);
    }

    const updated = { ...formData, [name]: processedValue };

    // Auto-generate suggested username if name changes and username is empty/matching previous
    if (name === 'fullName' && (!formData.username || formData.username === formData.fullName.toLowerCase().replace(/[^a-z0-9]/g, '.'))) {
      updated.username = processedValue.toLowerCase().trim().replace(/[^a-z0-9]/g, '.');
    }

    setFormData(updated);

    // Real-time validation if the field has been interacted with or form has been submitted
    if (touched[name] || hasSubmitted) {
      const error = validateSingleField(name, processedValue, updated);
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (error) {
          next[name] = error;
        } else {
          delete next[name];
          if (name === 'dob') delete next.dateOfBirth;
          if (name === 'relationship') delete next.relativeRelationship;
        }
        return next;
      });
    }

    // Re-check confirmPassword in real-time when password changes
    if (name === 'password' && (touched.confirmPassword || hasSubmitted)) {
      const confirmErr = validateSingleField('confirmPassword', updated.confirmPassword, updated);
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (confirmErr) next.confirmPassword = confirmErr;
        else delete next.confirmPassword;
        return next;
      });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateSingleField(name, value, formData);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (error) {
        next[name] = error;
      } else {
        delete next[name];
        if (name === 'dob') delete next.dateOfBirth;
        if (name === 'relationship') delete next.relativeRelationship;
      }
      return next;
    });
  };

  const handlePhoneKeyDown = (e) => {
    if (
      ['Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'].includes(e.key) ||
      e.ctrlKey ||
      e.metaKey
    ) {
      return;
    }
    // Block any non-digit character (allow only 0-9)
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  // Helper to retrieve error only when touched or submitted
  const getFieldError = (name) => {
    if (!touched[name] && !hasSubmitted) return null;
    return fieldErrors[name] || null;
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setActiveTab('login');
      if (window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
  };

  const isFormValid = useMemo(() => {
    const requiredFields = [
      'fullName', 'gender', 'dob', 'phone', 'email', 'address',
      'relativeName', 'relationship', 'relativePhone', 'bloodGroup',
      'username', 'password', 'confirmPassword'
    ];
    for (const field of requiredFields) {
      if (validateSingleField(field, formData[field], formData)) {
        return false;
      }
    }
    return !isLoading;
  }, [formData, isLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasSubmitted(true);
    setErrorMsg('');

    if (!isFormValid) {
      return;
    }

    const requiredFields = [
      'fullName', 'gender', 'dob', 'phone', 'email', 'address',
      'relativeName', 'relationship', 'relativePhone', 'bloodGroup',
      'username', 'password', 'confirmPassword'
    ];

    const newTouched = {};
    const newErrors = {};

    requiredFields.forEach((field) => {
      newTouched[field] = true;
      const err = validateSingleField(field, formData[field], formData);
      if (err) newErrors[field] = err;
    });

    setTouched((prev) => ({ ...prev, ...newTouched }));
    setFieldErrors(newErrors);

    if (duplicatePatientError) {
      setErrorMsg(duplicatePatientError);
      setFieldErrors((prev) => ({
        ...prev,
        fullName: duplicatePatientError,
        phone: duplicatePatientError,
      }));
      return;
    }
    if (usernameTaken) {
      setErrorMsg('Username already exists. Please choose a different one.');
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrorMsg('Please correct the highlighted fields before submitting.');
      const firstErrorField = Object.keys(newErrors)[0];
      const element = document.querySelector(`[name="${firstErrorField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        username: formData.username.trim(),
        password: formData.password,
        email: formData.email.trim(),
        fullName: formData.fullName.trim(),
        gender: formData.gender,
        dateOfBirth: formData.dob,
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        bloodGroup: formData.bloodGroup,
        allergies: formData.allergies?.trim() || null,
        relativeName: formData.relativeName.trim(),
        relativeRelationship: formData.relationship.trim(),
        relativePhone: formData.relativePhone.trim(),
        department: formData.department || undefined,
        doctorId: formData.attendingDoctor ? Number(formData.attendingDoctor) : undefined,
        admissionType: formData.admissionType || undefined,
        chiefComplaint: formData.chiefComplaint?.trim() || undefined
      };

      const res = await registerUser(payload);

      setSuccessMsg(res?.message || 'Patient registered successfully! Redirecting to login...');

      // Redirect to Patient Login page after a brief delay
      setTimeout(() => {
        if (onClose) {
          onClose();
        } else {
          setActiveTab('login');
        }
        window.location.href = '/login';
      }, 2000);
    } catch (err) {
      const status = err.status || err.response?.status;
      const respMsg = err.message || err.response?.data?.message;

      if (status === 401) {
        setErrorMsg('Token missing or expired. Please log in again.');
      } else if (status === 403) {
        setErrorMsg(respMsg || 'Role not allowed.');
      } else if (status === 409 || respMsg?.includes('already exists')) {
        const msg = respMsg || 'Username or email already exists.';
        setErrorMsg(msg);
        const map = { ...(err.fieldErrors || {}) };
        if (msg.toLowerCase().includes('username')) map.username = msg;
        if (msg.toLowerCase().includes('email')) map.email = msg;
        if (
          msg.toLowerCase().includes('name and phone') ||
          msg.toLowerCase().includes('name and mobile') ||
          msg.toLowerCase().includes('patient with this name') ||
          msg.toLowerCase().includes('same name')
        ) {
          map.fullName = msg;
          map.phone = msg;
          setDuplicatePatientError(msg);
        } else if (msg.toLowerCase().includes('phone') || msg.toLowerCase().includes('mobile')) {
          map.phone = msg;
        }
        setFieldErrors((prev) => ({ ...prev, ...map }));
      } else if (status === 422 || (err.fieldErrors && Object.keys(err.fieldErrors).length > 0)) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
        }
        setErrorMsg(respMsg || 'Validation error. Please correct the highlighted errors.');
      } else {
        setErrorMsg(respMsg || 'Registration failed. Please check your details and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const inputCls = "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all";
  const selectCls = "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all cursor-pointer";
  const labelCls = "block text-xs font-bold text-slate-700 mb-1.5";

  return (
    <div
      className="min-h-screen w-full bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 md:p-8"
      style={{ fontFamily: ff }}
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">

        {/* ── MODAL HEADER ── */}
        <div className="bg-[#0B132B] px-4 sm:px-6 py-3.5 sm:py-5 flex items-center justify-between text-white border-b border-slate-800 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-inner shrink-0">
              <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-white leading-tight truncate">
                Patient Registration · Lunar Hospitals
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 font-normal mt-0.5 truncate hidden xs:block sm:block">
                Clinical Intake Console (India Facility)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold transition-all border border-slate-700 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Back to Home</span>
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

        {/* ── FORM CONTENT ── */}
        <form onSubmit={handleSubmit} noValidate className="p-4 sm:p-7 md:p-8 space-y-6 sm:space-y-7 max-h-[calc(88vh-80px)] overflow-y-auto">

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
              <User className="w-4 h-4 text-teal-600" />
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
                    autoComplete="name"
                    maxLength={150}
                    value={formData.fullName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. Ramesh K. Sharma"
                    className={`${inputCls} ${getFieldError('fullName') ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                  />
                  {getFieldError('fullName') && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('fullName')}</p>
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
                    onBlur={handleBlur}
                    className={`${selectCls} ${getFieldError('gender') ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {getFieldError('gender') && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('gender')}</p>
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
                    max={new Date().toISOString().split('T')[0]}
                    value={formData.dob}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`${inputCls} ${(getFieldError('dob') || getFieldError('dateOfBirth')) ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                  />
                  {calculatedAge !== null && (
                    <p className="text-[11px] font-medium text-slate-500 mt-1">
                      Calculated Age: <span className="text-slate-800 font-semibold">{calculatedAge} years</span>
                    </p>
                  )}
                  {(getFieldError('dob') || getFieldError('dateOfBirth')) && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('dob') || getFieldError('dateOfBirth')}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Contact Phone Number (+91) <span className="text-rose-500">*</span>
                  </label>
                  <div
                    className={`flex items-center w-full bg-slate-50 border rounded-xl overflow-hidden focus-within:bg-white focus-within:ring-2 transition-all ${
                      getFieldError('phone')
                        ? 'border-rose-400 bg-rose-50/20 focus-within:border-rose-500 focus-within:ring-rose-500/20'
                        : 'border-slate-200 focus-within:border-teal-500 focus-within:ring-teal-500/20'
                    }`}
                  >
                    <span className="pl-3.5 pr-2 py-2.5 text-xs font-bold font-mono text-slate-600 select-none bg-slate-100/70 border-r border-slate-200">
                      +91
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      autoComplete="tel-national"
                      value={formData.phone}
                      onChange={handleChange}
                      onKeyDown={handlePhoneKeyDown}
                      onBlur={handleBlur}
                      placeholder="9876543210"
                      className="w-full px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none bg-transparent font-medium"
                    />
                  </div>
                  {getFieldError('phone') && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('phone')}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={150}
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="patient@gmail.com"
                    className={`${inputCls} ${getFieldError('email') ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                  />
                  {getFieldError('email') && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('email')}</p>
                  )}
                </div>
              </div>

              {/* Row 3: Residential Address */}
              <div>
                <label className={labelCls}>
                  Residential Address (India) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  maxLength={250}
                  value={formData.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="#142, 12th Main, Indiranagar, Bengaluru, Karnataka 560038"
                  className={`${inputCls} ${getFieldError('address') ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                />
                {getFieldError('address') && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('address')}</p>
                )}
              </div>
            </div>
          </div>


          {/* ══════════════════════════════════════════════════════════════════
              SECTION 2: ACCOMPANYING RELATIVE / ATTENDANT DETAILS
          ══════════════════════════════════════════════════════════════════ */}
          <div className="rounded-2xl border border-teal-100 bg-teal-50/25 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-teal-100/70 pb-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 uppercase tracking-wide">
                <Users className="w-4 h-4 text-teal-600" />
                2. ACCOMPANYING RELATIVE / ATTENDANT DETAILS
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>
                  Relative Person Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="relativeName"
                  maxLength={150}
                  value={formData.relativeName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="e.g. Sunita Sharma"
                  className={`${inputCls} ${getFieldError('relativeName') ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                />
                {getFieldError('relativeName') && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('relativeName')}</p>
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
                  onBlur={handleBlur}
                  className={`${selectCls} ${(getFieldError('relativeRelationship') || getFieldError('relationship')) ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Child">Child</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Relative">Relative</option>
                  <option value="Other">Other</option>
                </select>
                {(getFieldError('relativeRelationship') || getFieldError('relationship')) && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('relativeRelationship') || getFieldError('relationship')}</p>
                )}
              </div>

              <div>
                <label className={labelCls}>
                  Relative Phone (+91) <span className="text-rose-500">*</span>
                </label>
                <div
                  className={`flex items-center w-full bg-slate-50 border rounded-xl overflow-hidden focus-within:bg-white focus-within:ring-2 transition-all ${
                    getFieldError('relativePhone')
                      ? 'border-rose-400 bg-rose-50/20 focus-within:border-rose-500 focus-within:ring-rose-500/20'
                      : 'border-slate-200 focus-within:border-teal-500 focus-within:ring-teal-500/20'
                  }`}
                >
                  <span className="pl-3.5 pr-2 py-2.5 text-xs font-bold font-mono text-slate-600 select-none bg-slate-100/70 border-r border-slate-200">
                    +91
                  </span>
                  <input
                    type="tel"
                    name="relativePhone"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    autoComplete="tel-national"
                    value={formData.relativePhone}
                    onChange={handleChange}
                    onKeyDown={handlePhoneKeyDown}
                    onBlur={handleBlur}
                    placeholder="9876543210"
                    className="w-full px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none bg-transparent font-medium"
                  />
                </div>
                {getFieldError('relativePhone') && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('relativePhone')}</p>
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
              {/* Row 1: Blood Group (Card), Department, Attending Doctor */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">

                {/* Blood Group */}
                <div className="sm:col-span-4 flex flex-col justify-start">
                  <label className={labelCls}>
                    Blood Group <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 outline-none transition-all cursor-pointer ${
                      getFieldError('bloodGroup')
                        ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                    }`}
                  >
                    <option value="">-- Select Blood Group --</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                  {getFieldError('bloodGroup') && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('bloodGroup')}</p>
                  )}
                </div>

                {/* Department / Speciality */}
                <div className="sm:col-span-4 flex flex-col justify-start">
                  <label className={labelCls}>
                    Department / Speciality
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
                    <option value="5">Dr. James Sterling (Internal Medicine)</option>
                    <option value="1">Dr. Marcus Vance (Cardiology)</option>
                    <option value="2">Dr. Sophia Chen (Neurology)</option>
                    <option value="3">Dr. Aris Thorne (Orthopedics)</option>
                    <option value="4">Dr. Elena Rostova (Dermatology)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Admission Type */}
              <div>
                <label className={labelCls}>
                  Admission Type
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
                  Chief Clinical Complaint
                </label>
                <textarea
                  name="chiefComplaint"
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
              4. Patient Registration
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  minLength={3}
                  maxLength={50}
                  value={formData.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="e.g. ramesh.sharma"
                  className={`${inputCls} ${getFieldError('username') || usernameTaken ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                />
                {isCheckingUsername && (
                  <p className="text-xs text-slate-500 mt-1">Checking username availability...</p>
                )}
                {!isCheckingUsername && usernameMsg && (
                  <p className={`text-xs mt-1 font-medium ${usernameTaken ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {usernameMsg}
                  </p>
                )}
                {getFieldError('username') && !usernameMsg && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('username')}</p>
                )}
              </div>

              <div>
                <label className={labelCls}>
                  Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Min. 8 characters"
                  className={`${inputCls} ${getFieldError('password') ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                />
                {getFieldError('password') && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('password')}</p>
                )}
              </div>

              <div>
                <label className={labelCls}>
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Re-enter password"
                  className={`${inputCls} ${getFieldError('confirmPassword') ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                />
                {getFieldError('confirmPassword') && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{getFieldError('confirmPassword')}</p>
                )}
              </div>
            </div>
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
                disabled={isLoading || usernameTaken || isCheckingUsername || Boolean(duplicatePatientError) || isCheckingDuplicatePatient}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm transition-all shadow-sm hover:shadow active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    <span>Registering Patient...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Register Patient</span>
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