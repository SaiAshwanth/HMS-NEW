import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  X,
  UserPlus,
  HeartPulse,
  Calendar,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  CheckCircle2,
  BedDouble,
  ShieldAlert,
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  Lock,
  User,
  Stethoscope,
  Search
} from 'lucide-react';
import { useUIStore } from '../../../stores/uiStore';
import axiosInstance from '../../../axios/axios';
import { HOSPITAL_DEPARTMENTS, initialDoctors, initialWardBeds } from '../../../portals/superadmin/data/mockData';
import { PhoneInput } from '../../../portals/superadmin/components/PhoneInput';
import { Autocomplete } from '../../../portals/superadmin/components/Autocomplete';

const dedupe = (list) => [...new Map((list || []).map((d) => [String(d.id ?? d.DoctorId ?? ''), d])).values()];

const formatDoctorList = (rawList) => {
  if (!Array.isArray(rawList)) return [];
  const mapped = rawList.map((d) => {
    const id = String(d.id ?? d.DoctorId ?? '');
    const firstName = d.first_name || d.firstName || '';
    const lastName = d.last_name || d.lastName || '';
    const fullName = (firstName || lastName)
      ? `${firstName} ${lastName}`.trim()
      : (d.name || d.DoctorName || (id ? `Doctor #${id}` : 'Doctor'));
    const name = fullName.startsWith('Dr.') ? fullName : `Dr. ${fullName}`;
    const specialization = d.specialization || d.Specialization || d.specialty || '';
    const consultationFee = d.consultation_fee ?? d.consultationFee ?? d.ConsultationFee ?? '';
    return {
      ...d,
      id,
      name,
      specialization,
      specialty: specialization,
      consultationFee
    };
  });
  return dedupe(mapped);
};

export const PatientRegisterModal = () => {
  const navigate = useNavigate();
  const {
    isPatientRegisterModalOpen,
    closePatientRegisterModal,
    openAppointmentModal
  } = useUIStore();

  const [specialityOptions, setSpecialityOptions] = useState(HOSPITAL_DEPARTMENTS);
  const [doctorsList, setDoctorsList] = useState(() => formatDoctorList(initialDoctors));
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);

  const [wardBedsList, setWardBedsList] = useState(() => {
    try {
      const saved = localStorage.getItem('lunar_beds_v2');
      return saved ? JSON.parse(saved) : initialWardBeds;
    } catch {
      return initialWardBeds;
    }
  });

  // Section 1: Patient Personal Details
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');

  // Section 2: Relative / Attendant Details
  const [relativeName, setRelativeName] = useState('');
  const [relativeRelation, setRelativeRelation] = useState('Spouse');
  const [relativePhone, setRelativePhone] = useState('');

  // Section 3: Clinical Intake & Blood Group
  const [bloodGroup, setBloodGroup] = useState('');
  const [department, setDepartment] = useState('');
  const [assignedDoctorId, setAssignedDoctorId] = useState('');
  const [showDeptSearch, setShowDeptSearch] = useState(false);
  const [deptSearchQuery, setDeptSearchQuery] = useState('');
  const deptInputRef = React.useRef(null);
  const [showDocSearch, setShowDocSearch] = useState(false);
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const docInputRef = React.useRef(null);
  const [admissionType, setAdmissionType] = useState('OPD');
  const [selectedBed, setSelectedBed] = useState('');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [allergies, setAllergies] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');

  // Section 4: Patient Portal Login Credentials
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Username availability check while typing
  const [usernameMsg, setUsernameMsg] = useState('');
  const [usernameTaken, setUsernameTaken] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);

  // Live patient exists check (GET /patient-auth/patient-exists per PDF Section 2)
  const [patientMsg, setPatientMsg] = useState('');
  const [patientExists, setPatientExists] = useState(false);
  const [isCheckingPatient, setIsCheckingPatient] = useState(false);


  // Validation & UI State
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [copiedMRN, setCopiedMRN] = useState(false);

  // Keyboard and Scroll Lock handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isPatientRegisterModalOpen) {
        handleClose();
      }
    };
    if (isPatientRegisterModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isPatientRegisterModalOpen]);

  // 1. Initial Load when modal opens: Load specialities and all doctors (GET /doctors)
  useEffect(() => {
    if (!isPatientRegisterModalOpen) return;

    let isMounted = true;

    const loadInitialData = async () => {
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

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, [isPatientRegisterModalOpen]);

  // 2. Username availability check while typing (debounced 500ms, GET /patient-auth/username-available)
  useEffect(() => {
    const trimmed = username.trim();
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
          skipAuth: true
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
  }, [username]);

  // 2. Patient already exists? (NEW per PDF Section 2: GET /patient-auth/patient-exists)
  useEffect(() => {
    const parts = name.trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';
    const cleanDigits = phone.replace(/\D/g, '').slice(-10);

    if (!firstName || cleanDigits.length < 10) {
      setPatientMsg('');
      setPatientExists(false);
      setIsCheckingPatient(false);
      setErrors((prev) => {
        const next = { ...prev };
        if (next.phone?.includes('name and phone') || next.phone?.includes('already exists')) delete next.phone;
        if (next.name?.includes('name and phone') || next.name?.includes('already exists')) delete next.name;
        return next;
      });
      setSubmitError((prev) => (prev?.includes('name and phone') || prev?.includes('already exists') ? '' : prev));
      return;
    }

    setIsCheckingPatient(true);
    const timer = setTimeout(async () => {
      try {
        const queryParams = {
          firstName,
          phone: cleanDigits,
        };
        if (lastName) {
          queryParams.lastName = lastName;
        }

        let r = await axiosInstance.get('/patient-auth/patient-exists', {
          params: queryParams,
          skipAuth: true,
        });

        let exists = Boolean(r.data?.data?.exists);
        let msg = exists
          ? (r.data?.message || 'A patient with this name and phone number already exists.')
          : '';

        if (!exists && cleanDigits.length === 10) {
          try {
            const r2 = await axiosInstance.get('/patient-auth/patient-exists', {
              params: {
                ...queryParams,
                phone: `+91${cleanDigits}`,
              },
              skipAuth: true,
            });
            if (r2.data?.data?.exists) {
              exists = true;
              msg = r2.data?.message || 'A patient with this name and phone number already exists.';
            }
          } catch {}
        }

        setPatientExists(exists);
        setPatientMsg(msg);

        setErrors((prev) => {
          const next = { ...prev };
          if (exists) {
            next.phone = msg;
            next.name = msg;
          } else {
            if (next.phone?.includes('name and phone') || next.phone?.includes('already exists')) delete next.phone;
            if (next.name?.includes('name and phone') || next.name?.includes('already exists')) delete next.name;
          }
          return next;
        });

        if (exists) {
          setSubmitError(msg);
        } else {
          setSubmitError((prev) => (prev?.includes('name and phone') || prev?.includes('already exists') ? '' : prev));
        }
      } catch (err) {
        if (err.response?.status === 422) {
          setPatientMsg('');
          setPatientExists(false);
        }
      } finally {
        setIsCheckingPatient(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [name, phone]);

  // 3. User action: Selects or clears a speciality
  const handleDepartmentChange = async (spec) => {
    const chosenSpec = spec || '';
    setDepartment(chosenSpec);
    if (errors.department) setErrors((prev) => ({ ...prev, department: '' }));

    if (!chosenSpec) {
      // Clears the speciality: Reload all doctors ( GET /doctors )
      try {
        setIsLoadingDoctors(true);
        const r = await axiosInstance.get('/doctors', { skipAuth: true });
        setDoctorsList(formatDoctorList(r.data?.data || r.data || []));
      } catch {
        // Fallback
      } finally {
        setIsLoadingDoctors(false);
      }
      return;
    }

    // Selects a speciality: Reload doctors for that speciality and clear the selected doctor
    setAssignedDoctorId('');
    try {
      setIsLoadingDoctors(true);
      const r = await axiosInstance.get('/doctors', {
        params: { specialization: chosenSpec },
        skipAuth: true
      });
      setDoctorsList(formatDoctorList(r.data?.data || r.data || []));
    } catch (err) {
      console.warn('Could not load doctors for speciality:', err.message);
    } finally {
      setIsLoadingDoctors(false);
    }
  };

  // 4. User action: Selects a doctor first (no speciality yet)
  const handleDoctorChange = (value, selectedDoc) => {
    const docIdStr = String(value || '');
    setAssignedDoctorId(docIdStr);

    if (!docIdStr) return;

    // Set Speciality dropdown to that doctor's specialization. Don't reload doctor list!
    const d = selectedDoc || doctorsList.find((x) => String(x.id) === docIdStr);
    if (d?.specialization) {
      setDepartment(d.specialization);
      if (errors.department) setErrors((prev) => ({ ...prev, department: '' }));
    }
  };

  // Calculate age from DOB
  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    if (isNaN(birth.getTime())) return 0;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return Math.max(0, age);
  };

  const availableBeds = wardBedsList.filter((b) => b.status === 'Available');

  // Filtered departments based on search query
  const filteredDepartments = HOSPITAL_DEPARTMENTS.filter((dept) =>
    dept.toLowerCase().includes(deptSearchQuery.toLowerCase().trim())
  );

  // Filtered doctors based on search query
  const filteredDoctors = doctorsList.filter((d) => {
    const q = docSearchQuery.toLowerCase().trim();
    if (!q) return true;
    const nameMatch = (d.name || '').toLowerCase().includes(q);
    const specialtyMatch = (d.specialty || '').toLowerCase().includes(q);
    const feeMatch = String(d.consultationFee || '').includes(q);
    const deptMatch = (d.department || '').toLowerCase().includes(q);
    return nameMatch || specialtyMatch || feeMatch || deptMatch;
  });

  const handleClose = () => {
    closePatientRegisterModal();
    setTimeout(() => {
      setSubmitError('');
      setErrors({});
    }, 300);
  };

  const handleReset = () => {
    setName('');
    setPhone('');
    setEmail('');
    setGender('Male');
    setDob('');
    setAddress('');
    setRelativeName('');
    setRelativeRelation('Spouse');
    setRelativePhone('');
    setBloodGroup('');
    setDepartment('');
    setAssignedDoctorId('');
    setShowDeptSearch(false);
    setDeptSearchQuery('');
    setShowDocSearch(false);
    setDocSearchQuery('');
    setAdmissionType('OPD');
    setSelectedBed('');
    setChiefComplaint('');
    setAllergies('');
    setMedicalNotes('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setUsernameMsg('');
    setUsernameTaken(false);
    setIsCheckingUsername(false);
    setErrors({});
    setSubmitError('');
    setSuccessData(null);
  };

  const handleCopyMRN = (mrn) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(mrn);
      setCopiedMRN(true);
      setTimeout(() => setCopiedMRN(false), 2000);
    }
  };

  // Live client-side validation check for button enable/disable
  const todayStr = new Date().toISOString().split('T')[0];
  const isFormValid =
    Boolean(name.trim()) &&
    !/\d/.test(name) &&
    /^[a-zA-Z\s'-]+$/.test(name) &&
    Boolean(phone) &&
    phone.length === 10 &&
    Boolean(dob) &&
    dob <= todayStr &&
    Boolean(address.trim()) &&
    Boolean(relativeName.trim()) &&
    !/\d/.test(relativeName) &&
    /^[a-zA-Z\s'-]+$/.test(relativeName) &&
    Boolean(relativePhone) &&
    relativePhone.length === 10 &&
    Boolean(bloodGroup) &&
    Boolean(chiefComplaint.trim()) &&
    Boolean(username.trim()) &&
    username.trim().length >= 3 &&
    username.trim().length <= 50 &&
    Boolean(email.trim()) &&
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim()) &&
    Boolean(password) &&
    password.length >= 8 &&
    confirmPassword === password &&
    !isSubmitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!isFormValid) {
      return;
    }

    const newErrors = {};

    // Exact CareSphere HIMS validations
    if (!name.trim()) newErrors.name = 'Patient full name is required';
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) newErrors.phone = 'Enter a valid 10-digit mobile number';
    if (!dob) newErrors.dob = 'Date of birth is required';
    if (!address.trim()) newErrors.address = 'Residential address is required';
    if (!relativeName.trim()) newErrors.relativeName = 'Accompanying relative / attendant name is required';
    const cleanRelativePhone = relativePhone.replace(/\D/g, '').slice(-10);
    if (cleanRelativePhone.length !== 10) newErrors.relativePhone = 'Enter a valid 10-digit mobile number';

    // Blood group is mandatory
    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    if (!bloodGroup || !validBloodGroups.includes(bloodGroup)) {
      newErrors.bloodGroup = 'Blood group is mandatory. Please select a valid blood group';
    }

    if (!department) newErrors.department = 'Department / Speciality is required';
    if (!chiefComplaint.trim()) newErrors.chiefComplaint = 'Chief clinical complaint is required';
    if (username.trim().length < 3 || username.trim().length > 50) {
      newErrors.username = 'Username must be 3-50 characters';
    } else if (usernameTaken) {
      newErrors.username = 'Username already exists. Please choose a different one.';
    }
    if (!email.trim() || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // 1. Accompanying relative name and patient full name cannot be the same
    if (name.trim() && relativeName.trim() && name.trim().toLowerCase() === relativeName.trim().toLowerCase()) {
      newErrors.relativeName = 'Accompanying relative name cannot be the same as patient full name';
    }

    // 2. Database validation rules:
    // - Unique email required: Cannot use single email for different patients
    // - Unique username required for patient portal
    // - Number of patients can register on a single phone, but patient name and relative relationship cannot be duplicate under that phone
    let storedPatients = [];
    try {
      storedPatients = JSON.parse(localStorage.getItem('lunar_patients_v2') || '[]');
    } catch {
      storedPatients = [];
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedRelativeName = relativeName.trim().toLowerCase();

    // Rule: Cannot use single email for different patients
    const duplicateEmail = storedPatients.find(
      (p) => p.email && p.email.trim().toLowerCase() === normalizedEmail
    );
    if (duplicateEmail) {
      newErrors.email = 'This email address is already in use by another patient. Cannot use a single email for different patients.';
    }

    // Rule: Username must be unique
    const duplicateUsername = storedPatients.find(
      (p) => p.username && p.username.trim().toLowerCase() === normalizedUsername
    );
    if (duplicateUsername) {
      newErrors.username = 'This username is already taken. Please choose a different username.';
    }

    // Rule: Multi-patient on single phone number checks
    const existingWithSamePhone = storedPatients.filter((p) => {
      const pPhone = (p.phone || '').replace(/\D/g, '').slice(-10);
      return pPhone === cleanPhone;
    });

    for (const existing of existingWithSamePhone) {
      const existingPatientName = (existing.name || '').trim().toLowerCase();
      const existingRelName = (existing.relative?.name || '').trim().toLowerCase();
      const existingRelType = (existing.relative?.relationship || existing.relativeRelationship || '').toLowerCase();

      // Same phone cannot have another patient with identical name
      if (existingPatientName === normalizedName) {
        newErrors.name = 'A patient with this name is already registered under this contact phone number.';
        break;
      }

      // Same phone cannot have identical relative name and relationship
      if (existingRelName === normalizedRelativeName && existingRelType === relativeRelation.toLowerCase()) {
        newErrors.relativeRelation = `A patient with relationship '${relativeRelation}' and relative '${existing.relative?.name || existingRelName}' is already registered under this contact phone number.`;
        break;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const assignedDoctor = doctorsList.find((d) => String(d.id) === String(assignedDoctorId));
    setIsSubmitting(true);

    let accountUserId = null;
    let backendMRN = null;
    let backendPatientId = null;
    let registeredViaApi = false;

    // Doctor ID must be integer if valid, else null
    let numericDoctorId = null;
    if (assignedDoctorId) {
      const parsed = parseInt(assignedDoctorId, 10);
      if (!isNaN(parsed) && parsed > 0) {
        numericDoctorId = parsed;
      }
    }

    // Gender matching API specs (Male | Female | Other)
    const backendGender = ['Male', 'Female'].includes(gender) ? gender : 'Other';

    // Valid blood group list (guaranteed non-empty by validation)
    const backendBloodGroup = validBloodGroups.includes(bloodGroup) ? bloodGroup : 'O+';

    // Admission type formatted for backend
    let backendAdmissionType = 'Outpatient (OPD)';
    if (admissionType === 'Inpatient') {
      backendAdmissionType = 'Inpatient Admission (IPD)';
    } else if (admissionType === 'Emergency') {
      backendAdmissionType = 'Emergency Admission';
    }

    const apiPayload = {
      username: username.trim(),
      password,
      email: email.trim(),
      fullName: name.trim(),
      gender: backendGender,
      dateOfBirth: dob,
      phone: cleanPhone,
      address: address.trim(),
      bloodGroup: backendBloodGroup,
      allergies: allergies.trim() || null,
      relativeName: relativeName.trim(),
      relativeRelationship: relativeRelation,
      relativePhone: cleanRelativePhone,
      department: department || null,
      doctorId: numericDoctorId,
      admissionType: backendAdmissionType,
      chiefComplaint: chiefComplaint.trim() || null,
    };

    try {
      // 1. Send registration to backend auth API with skipAuth: true (no Authorization header for landing page)
      try {
        const registrationPayload = {
          username: username.trim(),
          password,
          email: email.trim(),
          fullName: name.trim(),
          gender,
          dateOfBirth: dob,
          phone: phone.trim(),
          address: address.trim(),
          bloodGroup: bloodGroup,
          allergies: allergies?.trim() || null,
          relativeName: relativeName.trim(),
          relativeRelationship: relativeRelation.trim(),
          relativePhone: relativePhone.trim(),
          department: department || undefined,
          doctorId: assignedDoctorId ? Number(assignedDoctorId) : undefined,
          admissionType: admissionType || undefined,
          chiefComplaint: chiefComplaint?.trim() || undefined,
        };

        const response = await axiosInstance.post(
          '/patient-auth/register',
          registrationPayload,
          {
            skipAuth: true,
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );

        const responseData = response.data?.data || response.data || {};
        accountUserId = responseData.UserId || responseData.userId || null;
        backendMRN = responseData.PatientMRN || responseData.patientMRN || responseData.mrn || null;
        backendPatientId = responseData.PatientId || responseData.patientId || null;
        registeredViaApi = true;
      } catch (apiErr) {
        const status = apiErr.response?.status;
        const respMsg = apiErr.response?.data?.message || apiErr.message;

        if (status === 401) {
          setIsSubmitting(false);
          setSubmitError('Token missing or expired. Please log in again.');
          return;
        } else if (status === 403) {
          setIsSubmitting(false);
          setSubmitError(respMsg || 'Role not allowed.');
          return;
        } else if (status === 409 || respMsg?.includes('already exists')) {
          const msg = respMsg || 'Username/email exists, or the same name + phone already exists.';
          const fieldMap = {};
          if (msg.toLowerCase().includes('username')) fieldMap.username = msg;
          if (msg.toLowerCase().includes('email')) fieldMap.email = msg;
          if (
            msg.toLowerCase().includes('name and phone') ||
            msg.toLowerCase().includes('name and mobile') ||
            msg.toLowerCase().includes('patient with this name') ||
            msg.toLowerCase().includes('same name')
          ) {
            fieldMap.name = msg;
            fieldMap.phone = msg;
          } else if (msg.toLowerCase().includes('phone') || msg.toLowerCase().includes('mobile')) {
            fieldMap.phone = msg;
          }
          setErrors(fieldMap);
          setIsSubmitting(false);
          setSubmitError(msg);
          return;
        } else if (status === 422 || apiErr.response?.data?.errors?.length) {
          const fieldMap = {};
          (apiErr.response?.data?.errors || []).forEach((errItem) => {
            if (errItem.field) fieldMap[errItem.field] = errItem.message;
          });
          setErrors(fieldMap);
          setIsSubmitting(false);
          setSubmitError(respMsg || 'Validation error from hospital authentication server.');
          return;
        }
        console.warn('Backend server registration error:', apiErr.message);
      }

      // 2. Build full patient clinical record dynamically
      const fallbackSerial = Math.floor(1000 + Math.random() * 9000);
      const newMRN = backendMRN || `LH-MRN-2026-${fallbackSerial}`;
      const newId = backendPatientId ? String(backendPatientId) : `pat-${Date.now()}`;
      const nowStr = new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });

      const newPatient = {
        id: newId,
        mrn: newMRN,
        userId: accountUserId,
        name: name.trim(),
        phone: `+91 ${cleanPhone}`,
        email: email.trim(),
        gender,
        dob,
        age: calculateAge(dob),
        address: address.trim(),
        relative: {
          name: relativeName.trim(),
          relationship: relativeRelation,
          phone: `+91 ${cleanRelativePhone}`,
        },
        bloodGroup: bloodGroup || undefined,
        emergencyContact: {
          name: relativeName.trim(),
          phone: `+91 ${cleanRelativePhone}`,
        },
        department,
        assignedDoctorId: assignedDoctor?.id,
        assignedDoctorName: assignedDoctor?.name,
        admissionType,
        wardBed: admissionType === 'Inpatient' ? selectedBed : undefined,
        status: admissionType === 'Inpatient' ? 'Admitted' : admissionType === 'Emergency' ? 'Critical' : 'Active OPD',
        chiefComplaint: chiefComplaint.trim(),
        allergies: allergies.trim() || 'No known drug allergies (NKDA)',
        medicalNotes: medicalNotes.trim() || undefined,
        username: username.trim(),
        registeredAt: nowStr,
        isRegisteredViaApi: registeredViaApi,
      };

      // 3. Sync to localStorage so it instantly appears in Super Admin & Staff Portals
      try {
        const storedPatients = JSON.parse(localStorage.getItem('lunar_patients_v2') || '[]');
        const updatedPatients = [newPatient, ...storedPatients];
        localStorage.setItem('lunar_patients_v2', JSON.stringify(updatedPatients));

        // Update bed if Inpatient
        if (admissionType === 'Inpatient' && selectedBed) {
          const storedBeds = JSON.parse(localStorage.getItem('lunar_beds_v2') || JSON.stringify(initialWardBeds));
          const updatedBeds = storedBeds.map((bed) => {
            if (bed.bedNumber === selectedBed || `${bed.ward} - ${bed.bedNumber}` === selectedBed) {
              return {
                ...bed,
                status: 'Occupied',
                patientId: newId,
                patientName: newPatient.name,
                admittedAt: nowStr,
              };
            }
            return bed;
          });
          localStorage.setItem('lunar_beds_v2', JSON.stringify(updatedBeds));
          setWardBedsList(updatedBeds);
        }

        // Add audit log
        const storedLogs = JSON.parse(localStorage.getItem('lunar_audit_logs_v2') || '[]');
        const newLog = {
          id: `log-${Date.now()}`,
          timestamp: nowStr,
          portal: 'Patient Intake',
          action: 'Patient Registered (Landing Page)',
          details: `Registered ${newPatient.name} (${newMRN}) with login '${newPatient.username}', attendant ${newPatient.relative?.name}. Blood: ${newPatient.bloodGroup || 'Not specified'}. Admission: ${admissionType}.`,
          user: 'Landing Intake Portal',
        };
        localStorage.setItem('lunar_audit_logs_v2', JSON.stringify([newLog, ...storedLogs]));
      } catch (storageErr) {
        console.error('Storage sync error:', storageErr);
      }

      // 4. Set Success State
      setSuccessData(newPatient);
    } catch (err) {
      console.error('Patient registration error:', err);
      setSubmitError(err.message || 'An unexpected error occurred while registering the patient.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isPatientRegisterModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto patient-registration-modal-scope">
        {/* Scoped CSS guaranteeing visible, high-contrast dark text in all inputs and selects */}
        <style>{`
          .patient-registration-modal-scope input,
          .patient-registration-modal-scope select,
          .patient-registration-modal-scope textarea {
            color: #0f172a !important;
            background-color: #ffffff !important;
          }
          .patient-registration-modal-scope input::placeholder,
          .patient-registration-modal-scope textarea::placeholder {
            color: #94a3b8 !important;
            opacity: 1 !important;
          }
          .patient-registration-modal-scope select option {
            color: #0f172a !important;
            background-color: #ffffff !important;
          }
          .patient-registration-modal-scope input[type="date"] {
            color-scheme: light !important;
            color: #0f172a !important;
          }
        `}</style>

        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="relative w-full max-w-4xl my-auto z-10 max-h-[92vh] flex flex-col bg-white text-slate-900 rounded-2xl sm:rounded-3xl border border-teal-500/25 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-r from-slate-900 via-[#13383C] to-slate-900 text-white border-b border-teal-800/40 shrink-0 gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-600/90 border border-teal-400/30 flex items-center justify-center text-white shadow-md shrink-0">
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-lg font-bold text-white leading-tight truncate">
                    Patient Registration · Lunar Hospitals
                  </h2>
                  <span className="hidden sm:inline-flex text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 shrink-0">
                    Clinical Intake
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 truncate hidden xs:block sm:block">
                  Complete official patient intake & create patient portal access
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body: Form or Success Card */}
          {successData ? (
            /* ================= SUCCESS CONFIRMATION SCREEN ================= */
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-900">
              <div className="text-center max-w-md mx-auto">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 shadow-inner mb-3">
                  <CheckCircle2 className="w-9 h-9 text-teal-600" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight">
                  Patient Registered Successfully!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  The clinical intake profile has been created and synced with Lunar Hospitals medical database.
                </p>
              </div>

              {/* Official MRN Digital Identity Card */}
              <div className="max-w-xl mx-auto bg-gradient-to-br from-slate-900 via-slate-800 to-[#102a2d] text-white rounded-2xl p-6 border border-teal-500/30 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-teal-300 uppercase">
                      LUNAR HOSPITALS • MEDICAL RECORD
                    </span>
                    <h4 className="text-lg font-bold text-white mt-0.5">{successData.name}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-teal-300 bg-teal-950/80 px-2.5 py-1 rounded-md border border-teal-500/30">
                      {successData.mrn}
                    </span>
                    <button
                      onClick={() => handleCopyMRN(successData.mrn)}
                      className="p-1.5 text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors cursor-pointer"
                      title="Copy MRN"
                    >
                      {copiedMRN ? <Check className="w-4 h-4 text-teal-300" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Gender & Age</span>
                    <span className="font-semibold text-slate-200">
                      {successData.gender}, {successData.age} yrs
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Blood Group</span>
                    <span className="font-semibold text-amber-300">
                      {successData.bloodGroup || 'Pending Screen'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Admission Type</span>
                    <span className="font-semibold text-teal-300">{successData.admissionType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Speciality</span>
                    <span className="font-semibold text-slate-200 truncate block">
                      {successData.department}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Attending Doctor</span>
                    <span className="font-semibold text-slate-200 truncate block">
                      {successData.assignedDoctorName || 'To Be Assigned'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Contact (+91)</span>
                    <span className="font-semibold text-slate-200">{successData.phone}</span>
                  </div>
                </div>

                {/* Login Notice */}
                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between bg-white/5 p-3 rounded-xl">
                  <div>
                    <span className="text-[10px] text-teal-300 font-bold uppercase tracking-wider block">
                      Patient Portal Login
                    </span>
                    <span className="text-xs text-slate-300">
                      Username: <strong className="text-white font-mono">{successData.username}</strong>
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 bg-white/10 px-2 py-0.5 rounded">
                    Password as configured
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <button
                  onClick={() => {
                    handleClose();
                    navigate('/login');
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-full transition-all shadow-md cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Proceed to Patient Login</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    handleClose();
                    openAppointmentModal();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition-all cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-teal-700" />
                  <span>Book Appointment Now</span>
                </button>

                <button
                  onClick={handleReset}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <span>Register Another</span>
                </button>
              </div>
            </div>
          ) : (
            /* ================= FORM BODY ================= */
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[80vh] text-slate-900">
              {submitError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <strong className="font-bold">Registration Notice:</strong> {submitError}
                  </div>
                </div>
              )}

              {/* SECTION 1: Patient Personal Details */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between pb-2 mb-3.5 border-b border-slate-200">
                  <span className="text-xs font-bold text-teal-900 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
                    1. Patient Personal Details
                  </span>
                  {/* <span className="text-[10px] text-slate-500 font-medium font-mono">
                    Official Demographics
                  </span> */}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh K. Sharma"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.name ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {(errors.name || (patientExists && patientMsg)) && <p className="text-[11px] text-rose-500 mt-1">{errors.name || patientMsg}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Gender <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 cursor-pointer"
                    >
                      <option value="Male" className="text-slate-900 bg-white">Male</option>
                      <option value="Female" className="text-slate-900 bg-white">Female</option>
                      <option value="Other" className="text-slate-900 bg-white">Other</option>
                      <option value="Prefer not to say" className="text-slate-900 bg-white">Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Date of Birth <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      placeholder="Select Date"
                      value={dob}
                      max={new Date().toISOString().split('T')[0]}
                      onChange={(e) => {
                        setDob(e.target.value);
                        if (errors.dob) setErrors((prev) => ({ ...prev, dob: '' }));
                      }}
                      style={{ colorScheme: 'light' }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium border rounded-lg focus:outline-none focus:ring-2 font-mono ${
                        errors.dob
                          ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-500/20'
                          : 'border-slate-300 focus:ring-teal-500/20 focus:border-teal-600'
                      }`}
                    />
                    {errors.dob && <p className="text-[11px] text-rose-500 mt-1">{errors.dob}</p>}
                    <div className="text-[10px] text-slate-600 mt-1 font-mono">
                      {dob ? (
                        <>
                          Calculated Age: <strong className="text-teal-900 font-bold">{calculateAge(dob)} years</strong>
                        </>
                      ) : (
                        <span className="text-slate-400 italic">Select date to calculate age</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Contact Phone (+91) <span className="text-rose-500">*</span>
                    </label>
                    <PhoneInput
                      value={phone}
                      onChange={(digits) => {
                        setPhone(digits);
                        if (digits.length > 0 && digits.length < 10) {
                          setErrors((prev) => ({ ...prev, phone: 'Phone number must be exactly 10 digits.' }));
                        } else {
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                        }
                      }}
                      onBlur={() => {
                        if (!phone) {
                          setErrors((prev) => ({ ...prev, phone: 'Phone number is required.' }));
                        } else if (phone.length < 10) {
                          setErrors((prev) => ({ ...prev, phone: 'Phone number must be exactly 10 digits.' }));
                        }
                      }}
                      error={errors.phone || (patientExists ? patientMsg : '')}
                      bgClassName="bg-white"
                    />
                    {(errors.phone || patientMsg) && <p className="text-[11px] text-rose-500 mt-1">{errors.phone || patientMsg}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={150}
                      placeholder="patient@gmail.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>}
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Residential Address (India) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="#142, 12th Main, Indiranagar, Bengaluru, Karnataka 560038"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.address ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {errors.address && <p className="text-[11px] text-rose-500 mt-1">{errors.address}</p>}
                  </div>
                </div>
              </div>

              {/* SECTION 2: Accompanying Relative / Attendant Details */}
              <div className="p-4 sm:p-5 bg-teal-50/70 rounded-2xl border border-teal-200">
                <div className="flex items-center gap-2 pb-2 mb-3.5 border-b border-teal-200">
                  <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                  <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                    2. Accompanying Relative / Attendant Details
                  </span>
                  <span className="text-[10px] text-teal-900 bg-teal-100 px-2 py-0.5 rounded-full font-bold ml-auto border border-teal-300">
                    Mandatory Triage
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Relative Person Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sunita Sharma"
                      value={relativeName}
                      onChange={(e) => {
                        setRelativeName(e.target.value);
                        if (errors.relativeName) setErrors((prev) => ({ ...prev, relativeName: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.relativeName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {errors.relativeName && <p className="text-[11px] text-rose-500 mt-1">{errors.relativeName}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Relationship to Patient <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={relativeRelation}
                      onChange={(e) => {
                        setRelativeRelation(e.target.value);
                        if (errors.relativeRelation) setErrors((prev) => ({ ...prev, relativeRelation: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium border rounded-lg focus:outline-none focus:ring-2 cursor-pointer ${
                        errors.relativeRelation
                          ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-500/20'
                          : 'border-slate-300 focus:ring-teal-500/20 focus:border-teal-600'
                      }`}
                    >
                      <option value="Spouse" className="text-slate-900 bg-white">Spouse</option>
                      <option value="Father" className="text-slate-900 bg-white">Father</option>
                      <option value="Mother" className="text-slate-900 bg-white">Mother</option>
                      <option value="Son" className="text-slate-900 bg-white">Son</option>
                      <option value="Daughter" className="text-slate-900 bg-white">Daughter</option>
                      <option value="Brother" className="text-slate-900 bg-white">Brother</option>
                      <option value="Sister" className="text-slate-900 bg-white">Sister</option>
                      <option value="Legal Guardian" className="text-slate-900 bg-white">Legal Guardian</option>
                      <option value="Friend / Caregiver" className="text-slate-900 bg-white">Friend / Caregiver</option>
                      <option value="Other Relative" className="text-slate-900 bg-white">Other Relative</option>
                    </select>
                    {errors.relativeRelation && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.relativeRelation}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Relative Phone (+91) <span className="text-rose-500">*</span>
                    </label>
                    <PhoneInput
                      value={relativePhone}
                      onChange={(digits) => {
                        setRelativePhone(digits);
                        if (digits.length > 0 && digits.length < 10) {
                          setErrors((prev) => ({ ...prev, relativePhone: 'Phone number must be exactly 10 digits.' }));
                        } else {
                          if (errors.relativePhone) setErrors((prev) => ({ ...prev, relativePhone: '' }));
                        }
                      }}
                      onBlur={() => {
                        if (!relativePhone) {
                          setErrors((prev) => ({ ...prev, relativePhone: 'Relative phone number is required.' }));
                        } else if (relativePhone.length < 10) {
                          setErrors((prev) => ({ ...prev, relativePhone: 'Phone number must be exactly 10 digits.' }));
                        }
                      }}
                      error={errors.relativePhone}
                      bgClassName="bg-white"
                    />
                    {errors.relativePhone && <p className="text-[11px] text-rose-500 mt-1">{errors.relativePhone}</p>}
                  </div>
                </div>
              </div>

              {/* SECTION 3: Clinical Intake & Blood Group */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 pb-2 mb-3.5 border-b border-slate-200">
                  <HeartPulse className="w-4 h-4 text-teal-700" />
                  <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                    3. Clinical Intake & Speciality
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {/* Blood Group */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Blood Group <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={bloodGroup}
                      onChange={(e) => {
                        setBloodGroup(e.target.value);
                        if (errors.bloodGroup) setErrors((prev) => ({ ...prev, bloodGroup: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer ${
                        errors.bloodGroup
                          ? 'border-rose-400 bg-rose-50/20'
                          : 'border-slate-300 focus:border-teal-600'
                      }`}
                    >
                      <option value="" className="text-slate-500 bg-white">-- Select Blood Group * --</option>
                      <option value="A+" className="text-slate-900 bg-white">A+ (A Positive)</option>
                      <option value="A-" className="text-slate-900 bg-white">A- (A Negative)</option>
                      <option value="B+" className="text-slate-900 bg-white">B+ (B Positive)</option>
                      <option value="B-" className="text-slate-900 bg-white">B- (B Negative)</option>
                      <option value="AB+" className="text-slate-900 bg-white">AB+ (AB Positive)</option>
                      <option value="AB-" className="text-slate-900 bg-white">AB- (AB Negative)</option>
                      <option value="O+" className="text-slate-900 bg-white">O+ (O Positive)</option>
                      <option value="O-" className="text-slate-900 bg-white">O- (O Negative)</option>
                    </select>
                    {errors.bloodGroup && <p className="text-[11px] text-rose-500 mt-1">{errors.bloodGroup}</p>}
                  </div>

                  {/* Department */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Department / Speciality <span className="text-rose-500">*</span>
                    </label>
                    <Autocomplete
                      name="department"
                      value={department}
                      onChange={handleDepartmentChange}
                      options={specialityOptions}
                      placeholder="-- Select Department / Speciality --"
                      emptyOptionLabel="-- Select Department / Speciality --"
                      error={Boolean(errors.department)}
                      required
                    />
                    {errors.department && <p className="text-[11px] text-rose-500 mt-1">{errors.department}</p>}
                  </div>

                  {/* Doctor */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Attending Specialist Doctor
                    </label>
                    <Autocomplete
                      name="assignedDoctorId"
                      value={assignedDoctorId}
                      onChange={handleDoctorChange}
                      options={doctorsList}
                      getOptionLabel={(d) => d.name}
                      getOptionValue={(d) => String(d.id)}
                      getOptionSubtitle={(d) => d.specialization ? `${d.specialization}${d.consultationFee ? ` — ₹${d.consultationFee}` : ''}` : ''}
                      placeholder={isLoadingDoctors ? 'Loading doctors...' : '-- Assign Doctor (or leave for triage) --'}
                      emptyOptionLabel="-- Assign Doctor (or leave for triage) --"
                      disabled={isLoadingDoctors}
                    />
                  </div>

                  {/* Admission Type */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Admission Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={admissionType}
                      onChange={(e) => setAdmissionType(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 cursor-pointer"
                    >
                      <option value="OPD" className="text-slate-900 bg-white">Outpatient (OPD)</option>
                      <option value="Inpatient" className="text-slate-900 bg-white">Inpatient Admission (IPD)</option>
                      <option value="Emergency" className="text-slate-900 bg-white">Trauma / Emergency Admission</option>
                    </select>
                  </div>

                  {/* Ward Bed (if Inpatient) */}
                  {admissionType === 'Inpatient' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Allocate Ward Bed (Available: {availableBeds.length} beds)
                      </label>
                      <select
                        value={selectedBed}
                        onChange={(e) => setSelectedBed(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 font-mono font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 cursor-pointer"
                      >
                        <option value="" className="text-slate-900 bg-white">-- Select Available Ward Bed --</option>
                        {availableBeds.map((b) => (
                          <option key={b.id} value={`${b.ward} - ${b.bedNumber}`} className="text-slate-900 bg-white">
                            {b.ward} — Bed #{b.bedNumber} (Sanitized)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Chief Complaint */}
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Chief Clinical Complaint <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Primary clinical symptoms, duration, acute triage severity..."
                      value={chiefComplaint}
                      onChange={(e) => {
                        setChiefComplaint(e.target.value);
                        if (errors.chiefComplaint) setErrors((prev) => ({ ...prev, chiefComplaint: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.chiefComplaint ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {errors.chiefComplaint && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.chiefComplaint}</p>
                    )}
                  </div>

                  {/* Allergies */}
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Known Drug Allergies / Sensitivities
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Penicillin, Paracetamol, Latex (or type 'None')"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: Patient Portal Login Credentials */}
              <div className="p-4 sm:p-5 bg-slate-100/70 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 pb-2 mb-3.5 border-b border-slate-200">
                  <ShieldAlert className="w-4 h-4 text-teal-700" />
                  <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                   4. Patient Registration
                  </span>
                  <span className="text-[10px] text-slate-600 font-mono ml-auto">
                    Self-Service Login
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Username <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={50}
                        placeholder="e.g. ramesh.sharma"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                        }}
                        className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                          errors.username || usernameTaken
                            ? 'border-rose-400 bg-rose-50/20'
                            : usernameMsg && !usernameTaken
                            ? 'border-emerald-500 bg-emerald-50/20 focus:border-emerald-600'
                            : 'border-slate-300 focus:border-teal-600'
                        }`}
                      />
                      {isCheckingUsername && (
                        <span className="absolute right-3 top-2.5 text-[10px] text-slate-400 animate-pulse">
                          Checking...
                        </span>
                      )}
                    </div>
                    {errors.username ? (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.username}</p>
                    ) : usernameMsg ? (
                      <p className={`text-[11px] mt-1 font-medium ${usernameTaken ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {usernameMsg}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Password <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Min. 6 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {errors.password && <p className="text-[11px] text-rose-500 mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Confirm Password <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white text-slate-900 font-medium placeholder:text-slate-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-teal-600'
                        }`}
                    />
                    {errors.confirmPassword && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.confirmPassword}</p>
                    )}
                  </div>
                </div>


              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto text-center px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isFormValid || isSubmitting || usernameTaken || isCheckingUsername || Boolean(duplicatePatientError) || isCheckingDuplicatePatient}
                  className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? 'Registering Patient...' : 'Register Patient'}</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PatientRegisterModal;
