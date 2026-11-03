import React, { useState } from 'react';
import {
  X,
  UserPlus,
  HeartPulse,
  Users2,
  Calendar,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  CheckCircle2,
  BedDouble,
  ShieldAlert
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { HOSPITAL_DEPARTMENTS } from '../data/mockData.js';
import { PhoneInput } from './PhoneInput.jsx';
import { useFormValidation } from '../hooks/useFormValidation.js';
import { PasswordInput } from './PasswordInput.jsx';

export const PatientRegistrationModal = () => {
  const {
    isPatientModalOpen,
    setIsPatientModalOpen,
    registerPatient,
    doctors,
    wardBeds
  } = useHMS();

  // Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('1990-01-01');
  // Residential address (required by backend)
  const [address, setAddress] = useState('');

  // Relative / Attendant person coming with patient (Crucial user requirement)
  const [relativeName, setRelativeName] = useState('');
  const [relativeRelation, setRelativeRelation] = useState('Spouse');
  const [relativePhone, setRelativePhone] = useState('');

  // Blood group (Optional to fill as requested by user)
  const [bloodGroup, setBloodGroup] = useState('');

  // Clinical
  const [department, setDepartment] = useState('General Internal Medicine');
  const [assignedDoctorId, setAssignedDoctorId] = useState('');
  const [admissionType, setAdmissionType] = useState('OPD');
  const [selectedBed, setSelectedBed] = useState('');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [allergies, setAllergies] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');

  // Patient portal login credentials
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Backend (server-side) field errors; client-side errors are derived live below
  const [serverErrors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live client-side validation of the current values (order = visual order in the form)
  const todayStr = new Date().toISOString().split('T')[0];
  const clientErrors = {};
  if (!firstName.trim()) clientErrors.firstName = 'First name is required';
  if (!gender) clientErrors.gender = 'Gender is required (Male, Female, or Other)';
  if (!dob) clientErrors.dob = 'Date of birth is required';
  else if (dob > todayStr) clientErrors.dob = 'Date of birth cannot be in the future';
  if (!phone) clientErrors.phone = 'Contact phone number is required';
  else if (phone.length !== 10) clientErrors.phone = 'Enter a valid 10-digit mobile number';
  if (!email.trim()) clientErrors.email = 'Email address is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) clientErrors.email = 'Enter a valid email address';
  if (!address.trim()) clientErrors.address = 'Residential address is required';
  if (!relativeName.trim()) clientErrors.relativeName = 'Accompanying relative / attendant name is required';
  if (!relativePhone) clientErrors.relativePhone = 'Relative phone number is required';
  else if (relativePhone.length !== 10) clientErrors.relativePhone = 'Enter a valid 10-digit mobile number';
  if (!bloodGroup) clientErrors.bloodGroup = 'Blood group is required';
  if (!chiefComplaint.trim()) clientErrors.chiefComplaint = 'Reason for visit is required';
  if (!username.trim()) clientErrors.username = 'Username is required';
  else if (username.trim().length < 3 || username.trim().length > 50) clientErrors.username = 'Username must be 3-50 characters';
  if (!password) clientErrors.password = 'Password is required';
  else if (password.length < 6 || password.length > 128) clientErrors.password = 'Password must be 6-128 characters';
  if (!confirmPassword) clientErrors.confirmPassword = 'Please confirm the password';
  else if (confirmPassword !== password) clientErrors.confirmPassword = 'Passwords do not match';

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setGender('Male');
    setDob('1990-01-01');
    setAddress('');
    setRelativeName('');
    setRelativeRelation('Spouse');
    setRelativePhone('');
    setBloodGroup('');
    setDepartment('General Internal Medicine');
    setAssignedDoctorId('');
    setAdmissionType('OPD');
    setSelectedBed('');
    setChiefComplaint('');
    setAllergies('');
    setMedicalNotes('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    setIsPatientModalOpen(false);
  };

  const {
    formRef,
    errors,
    markTouched,
    markDirty,
    attemptSubmit,
  } = useFormValidation({ isOpen: isPatientModalOpen, clientErrors, serverErrors });

  if (!isPatientModalOpen) return null;

  // Calculate age from DOB
  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const diff = Date.now() - new Date(birthDate).getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const availableBeds = wardBeds.filter((b) => b.status === 'Available');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      newErrors.name = 'Patient full name is required';
    } else if (/\d/.test(name)) {
      newErrors.name = 'Name cannot contain numbers';
    } else if (!/^[a-zA-Z\s'-]+$/.test(name)) {
      newErrors.name = 'Name must contain only alphabetic characters, spaces, hyphens, or apostrophes';
    }

    if (!phone || phone.length !== 10) newErrors.phone = 'Phone number must be exactly 10 digits.';
    if (!dob) {
      newErrors.dob = 'Date of birth is required';
    } else if (dob > new Date().toISOString().split('T')[0]) {
      newErrors.dob = 'Date of birth cannot be in the future';
    }

    if (!relativeName.trim()) {
      newErrors.relativeName = 'Accompanying relative / attendant name is required';
    } else if (/\d/.test(relativeName)) {
      newErrors.relativeName = 'Name cannot contain numbers';
    } else if (!/^[a-zA-Z\s'-]+$/.test(relativeName)) {
      newErrors.relativeName = 'Name must contain only alphabetic characters, spaces, hyphens, or apostrophes';
    }

    if (!relativePhone || relativePhone.length !== 10) newErrors.relativePhone = 'Phone number must be exactly 10 digits.';
    if (!chiefComplaint.trim()) newErrors.chiefComplaint = 'Chief clinical complaint is required';
    if (username.trim().length < 3 || username.trim().length > 50) newErrors.username = 'Username must be 3-50 characters';
    if (!email.trim() || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (confirmPassword !== password) newErrors.confirmPassword = 'Passwords do not match';

    const assignedDoctor = doctors.find((d) => String(d.id) === String(assignedDoctorId));

    setIsSubmitting(true);
    try {
      const trimmedFirst = firstName.trim();
      const trimmedLast = lastName.trim();
      const combined = `${trimmedFirst}${trimmedLast ? ` ${trimmedLast}` : ''}`;
      await registerPatient({
        firstName: trimmedFirst,
        lastName: trimmedLast || undefined,
        name: combined,
        fullName: combined,
        phone: phone.startsWith('+') ? phone : `+91${phone}`,
        email: email.trim(),
        gender,
        dob,
        age: calculateAge(dob),
        address: address.trim(),
        relative: {
          name: relativeName.trim(),
          relationship: relativeRelation,
          phone: relativePhone.startsWith('+') ? relativePhone : `+91${relativePhone}`,
        },
        bloodGroup: bloodGroup ? bloodGroup : undefined, // Optional
        department,
        assignedDoctorId: assignedDoctor?.id,
        doctorId: assignedDoctor?.id,
        assignedDoctorName: assignedDoctor?.name,
        admissionType,
        wardBed: admissionType === 'Inpatient' ? selectedBed : undefined,
        status: admissionType === 'Inpatient' ? 'Admitted' : admissionType === 'Emergency' ? 'Critical' : 'Active OPD',
        chiefComplaint: chiefComplaint.trim(),
        allergies: allergies.trim() || undefined,
        medicalNotes: medicalNotes.trim() || undefined,
        username: username.trim(),
        password,
      });

      resetForm();
      setIsPatientModalOpen(false);
    } catch (err) {
      // registerPatient already surfaced a toast; map any field-level (422) errors onto the form.
      if (err.fieldErrors) setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      if (err.message) setErrors((prev) => ({ ...prev, general: err.message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shrink-0">
              <UserPlus className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight truncate">Patient Registration · Lunar Hospitals</h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Super Admin Clinical Intake Console (India Facility)
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          onBlur={markTouched}
          onChange={markDirty}
          className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1 min-h-0"
        >
          {errors.general && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errors.general}</span>
            </div>
          )}

          {/* Section 1: Patient Personal Details */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                1. Patient Personal Details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  required
                  placeholder="e.g. Ramesh"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (errors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.firstName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.firstName && <p className="text-[11px] text-rose-500 mt-1">{errors.firstName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  placeholder="e.g. Sharma"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (errors.lastName) setErrors((prev) => ({ ...prev, lastName: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.lastName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.lastName && <p className="text-[11px] text-rose-500 mt-1">{errors.lastName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <select
                  name="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && <p className="text-[11px] text-rose-500 mt-1">{errors.gender}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date of Birth <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  name="dob"
                  required
                  value={dob}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setDob(e.target.value);
                    if (errors.dob) setErrors((prev) => ({ ...prev, dob: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-mono ${errors.dob ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                <div className="text-[10px] text-slate-500 mt-1">
                  Calculated Age: <span className="font-semibold text-slate-700">{calculateAge(dob)} years</span>
                </div>
                {errors.dob && <p className="text-[11px] text-rose-500 mt-1">{errors.dob}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone Number (+91) <span className="text-rose-500">*</span>
                </label>
                <PhoneInput
                  name="phone"
                  value={phone}
                  onChange={(digits) => {
                    setPhone(digits);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  error={errors.phone}
                />
                {errors.phone && <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={150}
                  placeholder="patient@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>}
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Residential Address (India) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  placeholder="#142, 12th Main, Indiranagar, Bengaluru, Karnataka 560038"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.address ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.address && <p className="text-[11px] text-rose-500 mt-1">{errors.address}</p>}
              </div>
            </div>
          </div>

          {/* Section 2: Relative / Attendant Coming With Patient */}
          <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-3 border-b border-teal-200/60">
              <div className="flex items-center gap-2 min-w-0">
                <Users2 className="w-4 h-4 text-teal-700 shrink-0" />
                <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                  2. Accompanying Relative / Attendant Details
                </span>
              </div>
              <span className="text-[10px] text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full font-medium shrink-0">
                Lunar Hospitals Mandatory Triage
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Relative Person Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="relativeName"
                  required
                  placeholder="e.g. Sunita Sharma"
                  value={relativeName}
                  onChange={(e) => {
                    setRelativeName(e.target.value);
                    if (errors.relativeName) setErrors((prev) => ({ ...prev, relativeName: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.relativeName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.relativeName && <p className="text-[11px] text-rose-500 mt-1">{errors.relativeName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Relationship to Patient <span className="text-rose-500">*</span>
                </label>
                <select
                  value={relativeRelation}
                  onChange={(e) => setRelativeRelation(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                  <option value="Legal Guardian">Legal Guardian</option>
                  <option value="Friend / Caregiver">Friend / Caregiver</option>
                  <option value="Other Relative">Other Relative</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Relative Phone (+91) <span className="text-rose-500">*</span>
                </label>
                <PhoneInput
                  name="relativePhone"
                  value={relativePhone}
                  onChange={(digits) => {
                    setRelativePhone(digits);
                    if (errors.relativePhone) setErrors((prev) => ({ ...prev, relativePhone: '' }));
                  }}
                  error={errors.relativePhone}
                  bgClassName="bg-white"
                />
                {errors.relativePhone && <p className="text-[11px] text-rose-500 mt-1">{errors.relativePhone}</p>}
              </div>
            </div>
          </div>

          {/* Section 3: Clinical & Triage Details */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <HeartPulse className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">
                3. Clinical Intake & Blood Group
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-200/60">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-800">
                    Blood Group <span className="text-rose-500">*</span>
                  </label>
                </div>
                <select
                  name="bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => {
                    setBloodGroup(e.target.value);
                    if (errors.bloodGroup) setErrors((prev) => ({ ...prev, bloodGroup: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 font-semibold text-slate-800 ${errors.bloodGroup
                    ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:ring-amber-500/20 focus:border-amber-600'
                    }`}
                >
                  <option value="">-- Select Blood Group --</option>
                  <option value="A+">A+ (A Positive)</option>
                  <option value="A-">A- (A Negative)</option>
                  <option value="B+">B+ (B Positive)</option>
                  <option value="B-">B- (B Negative)</option>
                  <option value="AB+">AB+ (AB Positive)</option>
                  <option value="AB-">AB- (AB Negative)</option>
                  <option value="O+">O+ (O Positive)</option>
                  <option value="O-">O- (O Negative)</option>
                  <option value="Unknown">Unknown</option>
                </select>
                {errors.bloodGroup && <p className="text-[11px] text-rose-500 mt-1">{errors.bloodGroup}</p>}
                <p className="text-[10px] text-slate-500 mt-1">Can be screened at Lunar Hospitals Pathology Lab.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department / Speciality <span className="text-rose-500">*</span>
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-medium"
                >
                  {HOSPITAL_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attending Doctor
                </label>
                <select
                  value={assignedDoctorId}
                  onChange={(e) => setAssignedDoctorId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="">-- Assign Doctor (or leave for triage) --</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialty}) — ₹{d.consultationFee}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admission Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={admissionType}
                  onChange={(e) => setAdmissionType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="OPD">Outpatient (OPD)</option>
                  <option value="Inpatient">Inpatient Admission (IPD)</option>
                  <option value="Emergency">Trauma / Emergency Admission</option>
                </select>
              </div>

              {admissionType === 'Inpatient' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Allocate Ward Bed (Available: {availableBeds.length} beds)
                  </label>
                  <select
                    value={selectedBed}
                    onChange={(e) => setSelectedBed(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-mono"
                  >
                    <option value="">-- Select Available Ward Bed --</option>
                    {availableBeds.map((b) => (
                      <option key={b.id} value={`${b.ward} - ${b.bedNumber}`}>
                        {b.ward} — Bed #{b.bedNumber} (Sanitized)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Visit <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  name="chiefComplaint"
                  required
                  placeholder="Primary clinical symptoms, duration, acute triage severity..."
                  value={chiefComplaint}
                  onChange={(e) => {
                    setChiefComplaint(e.target.value);
                    if (errors.chiefComplaint) setErrors((prev) => ({ ...prev, chiefComplaint: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.chiefComplaint ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.chiefComplaint && <p className="text-[11px] text-rose-500 mt-1">{errors.chiefComplaint}</p>}
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Known Drug Allergies / Sensitivities
                </label>
                <input
                  type="text"
                  placeholder="e.g. Penicillin, Paracetamol, Late-x (or type 'None')"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Patient Portal Login Credentials */}
          <div className="p-4 bg-slate-900/[0.03] rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-200">
              <ShieldAlert className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                4. Patient Registration
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  required
                  minLength={3}
                  maxLength={50}
                  placeholder="e.g. ramesh.sharma"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.username ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.username && <p className="text-[11px] text-rose-500 mt-1">{errors.username}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password <span className="text-rose-500">*</span>
                </label>
                <PasswordInput
                  name="password"
                  required
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.password && <p className="text-[11px] text-rose-500 mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <PasswordInput
                  name="confirmPassword"
                  required
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.confirmPassword && <p className="text-[11px] text-rose-500 mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-2">
              These credentials create the patient's login for the patient portal (same username/password they'll use at /login).
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSubmitting ? 'Registering...' : 'Register Patient at Lunar Hospitals'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
