import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Stethoscope,
  GraduationCap,
  Clock,
  Phone,
  Mail,
  Building,
  DollarSign,
  Award,
  CheckCircle2,
  CalendarCheck,
  Calendar,
  User,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { PhoneInput } from './PhoneInput.jsx';
import { TimeRangePicker } from './TimeRangePicker.jsx';
import { useFormValidation } from '../hooks/useFormValidation.js';
import { PasswordInput } from './PasswordInput.jsx';
import { fetchSpecializations } from '../../../services/specialityDoctorService.js';
import {
  normalizeDoctorValues,
  formatOpdTimings12H,
  validateOpdTimings,
  validateIndianMobile,
  formatDateInput,
  validateEmploymentDates,
  parseTime,
  formatTime,
  timeToMinutes,
  parseTimeRangeTo24H,
  convertTo24Hour,
  mapDutyStatus,
  resolveDoctorKey,
  buildDoctorUpdatePayload
} from '../utils/doctorFormValidation.js';

export {
  normalizeDoctorValues,
  formatOpdTimings12H,
  validateOpdTimings,
  validateIndianMobile,
  formatDateInput,
  validateEmploymentDates,
  parseTime,
  formatTime,
  timeToMinutes,
  parseTimeRangeTo24H,
  convertTo24Hour,
  mapDutyStatus,
  resolveDoctorKey,
  buildDoctorUpdatePayload
};

// Normalized fingerprint of the editable doctor fields, used to tell whether an edit changed anything.
// (Inputs hand back strings, so numbers/days are normalized before comparing.)
const editSnapshot = (v) =>
  JSON.stringify([
    String(v.firstName || '').trim(),
    String(v.lastName || '').trim(),
    v.gender || '',
    v.specialty || '',
    String(Number(v.experience)),
    String(v.qualification || '').trim(),
    String(v.phone || ''),
    String(v.email || '').trim(),
    String(Number(v.consultationFee)),
    String(v.roomNumber || '').trim(),
    String(v.licenseNumber || '').trim(),
    v.opdTimings || '',
    [...(v.selectedDays || [])].sort().join(','),
    v.status || '',
  ]);

export const DoctorRegistrationModal = ({ doctorToEdit: propDoctorToEdit } = {}) => {
  const {
    isDoctorModalOpen,
    setIsDoctorModalOpen,
    registerDoctor,
    updateDoctor,
    doctorToEdit: contextDoctorToEdit,
    setDoctorToEdit: contextSetDoctorToEdit,
  } = useHMS();

  const editingDoctor = propDoctorToEdit || contextDoctorToEdit;

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [specialty, setSpecialty] = useState('Cardiology');
  const [experience, setExperience] = useState(10);
  const [qualification, setQualification] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Employment Details
  const [dateOfJoining, setDateOfJoining] = useState('');
  const [currentlyWorking, setCurrentlyWorking] = useState(true);
  const [lastWorkingDate, setLastWorkingDate] = useState('');

  // Additional Indian HMS properties
  const [consultationFee, setConsultationFee] = useState(1000); // in INR ₹
  const [roomNumber, setRoomNumber] = useState('OPD Suite 201');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [opdTimings, setOpdTimings] = useState('09:00 AM - 02:00 PM');
  const [selectedDays, setSelectedDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [status, setStatus] = useState('On Duty');

  // Doctor portal login credentials
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Snapshot of original normalized doctor profile values (for change detection in edit mode)
  const [initialSnapshot, setInitialSnapshot] = useState(null);

  // Backend (server-side) field errors; client-side errors are derived live below
  const [serverErrors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialEditSnapshot, setInitialEditSnapshot] = useState(null); // edit mode: values the form opened with

  // Specialities API state
  const [specialities, setSpecialities] = useState([]);
  const [isLoadingSpecialities, setIsLoadingSpecialities] = useState(false);
  const [specialitiesError, setSpecialitiesError] = useState(null);

  // Fetch specialities when modal opens
  useEffect(() => {
    if (!isDoctorModalOpen) return;
    let isMounted = true;
    setIsLoadingSpecialities(true);
    setSpecialitiesError(null);

    fetchSpecializations()
      .then((data) => {
        if (isMounted) {
          setSpecialities(data || []);
          if (data && data.length > 0 && !editingDoctor && !specialty) {
            setSpecialty(data[0]);
          }
        }
      })
      .catch((err) => {
        if (isMounted) {
          setSpecialitiesError(err.message || 'Failed to load specialities');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingSpecialities(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isDoctorModalOpen]);

  // Form initialization tracking to avoid overwriting live user edits on re-renders
  const initializedDoctorKeyRef = useRef(null);

  // Populate form when editing an existing doctor; reset when registering
  useEffect(() => {
    if (!isDoctorModalOpen) {
      initializedDoctorKeyRef.current = null;
      setInitialSnapshot(null);
      return;
    }

    const currentKey = editingDoctor
      ? (resolveDoctorKey(editingDoctor) || editingDoctor.id || editingDoctor.DoctorId || editingDoctor.doctorId || editingDoctor.username || 'editing')
      : 'new';

    // Prevent overwriting user's in-progress typing if modal is already open for this doctor
    if (initializedDoctorKeyRef.current === currentKey) {
      return;
    }
    initializedDoctorKeyRef.current = currentKey;

    if (editingDoctor) {
      const rawName = editingDoctor.name || '';
      const cleanName = rawName.replace(/^Dr\.?\s*/i, '').trim();
      const nameParts = cleanName.split(' ');
      const parsedFirst = editingDoctor.firstName || nameParts[0] || '';
      const parsedLast = editingDoctor.lastName !== undefined && editingDoctor.lastName !== null
        ? editingDoctor.lastName
        : nameParts.slice(1).join(' ') || '';
      const parsedPhone = editingDoctor.phone
        ? String(editingDoctor.phone).replace('+91', '').replace(/\D/g, '').slice(-10)
        : '';
      const parsedFee =
        editingDoctor.consultationFee !== undefined && editingDoctor.consultationFee !== null
          ? Number(editingDoctor.consultationFee)
          : 1000;
      const rawExp =
        editingDoctor.yearsOfExperience !== undefined && editingDoctor.yearsOfExperience !== null
          ? editingDoctor.yearsOfExperience
          : editingDoctor.experience !== undefined && editingDoctor.experience !== null
          ? editingDoctor.experience
          : 10;
      const parsedExp = Number(rawExp);

      let parsedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      const rawDays = editingDoctor.availableDays ?? editingDoctor.AvailableDays ?? editingDoctor.selectedDays;
      if (Array.isArray(rawDays) && rawDays.length > 0) {
        parsedDays = rawDays;
      } else if (typeof rawDays === 'string') {
        const splitDays = rawDays.split(',').map((s) => s.trim()).filter(Boolean);
        if (splitDays.length > 0) parsedDays = splitDays;
      }

      let parsedTimings = '09:00 AM - 02:00 PM';
      if (editingDoctor.opdTimings) {
        parsedTimings = formatOpdTimings12H(editingDoctor.opdTimings);
      } else if (editingDoctor.opdStartTime && editingDoctor.opdEndTime) {
        parsedTimings = formatOpdTimings12H(`${editingDoctor.opdStartTime} - ${editingDoctor.opdEndTime}`);
      } else if (editingDoctor.ShiftTime || editingDoctor.shiftTime) {
        parsedTimings = formatOpdTimings12H(editingDoctor.ShiftTime || editingDoctor.shiftTime);
      }

      const parsedSpecialty = editingDoctor.specialization || editingDoctor.specialty || 'Cardiology';
      const parsedGender = editingDoctor.gender || 'Male';
      const parsedQualification = editingDoctor.qualificationDegree || editingDoctor.qualification || '';
      const parsedEmail = (editingDoctor.email || '').trim().toLowerCase();
      const parsedRoom = editingDoctor.opdCabin || editingDoctor.roomNumber || 'OPD Suite 201';
      const parsedLicense = editingDoctor.registrationNumber || editingDoctor.licenseNumber || '';
      const parsedStatus = mapDutyStatus(editingDoctor.dutyStatus || editingDoctor.status);

      const parsedDoj = formatDateInput(
        editingDoctor.dateOfJoining ||
        editingDoctor.joiningDate ||
        editingDoctor.joinedDate ||
        editingDoctor.doj ||
        editingDoctor.DOJ ||
        ''
      );
      const parsedCurrentlyWorking =
        editingDoctor.currentlyWorking !== undefined && editingDoctor.currentlyWorking !== null
          ? Boolean(editingDoctor.currentlyWorking)
          : editingDoctor.isCurrentlyWorking !== undefined && editingDoctor.isCurrentlyWorking !== null
          ? Boolean(editingDoctor.isCurrentlyWorking)
          : !(editingDoctor.lastWorkingDate || editingDoctor.relievingDate || editingDoctor.dateOfRelieving);
      const parsedLastWorkingDate = parsedCurrentlyWorking
        ? ''
        : formatDateInput(
            editingDoctor.lastWorkingDate ||
            editingDoctor.relievingDate ||
            editingDoctor.dateOfRelieving ||
            ''
          );

      setFirstName(parsedFirst);
      setLastName(parsedLast);
      setGender(parsedGender);
      setSpecialty(parsedSpecialty);
      setExperience(parsedExp);
      setQualification(parsedQualification);
      setPhone(parsedPhone);
      setEmail(parsedEmail);
      setDateOfJoining(parsedDoj);
      setCurrentlyWorking(parsedCurrentlyWorking);
      setLastWorkingDate(parsedLastWorkingDate);
      setConsultationFee(parsedFee);
      setRoomNumber(parsedRoom);
      setLicenseNumber(parsedLicense);
      setOpdTimings(parsedTimings);
      setSelectedDays(parsedDays);
      setStatus(parsedStatus);
      setUsername(editingDoctor.username || '');
      setPassword('');
      setConfirmPassword('');
      setErrors({});

      const initialData = {
        firstName: parsedFirst,
        lastName: parsedLast,
        gender: parsedGender,
        specialty: parsedSpecialty,
        experience: parsedExp,
        qualification: parsedQualification,
        phone: parsedPhone,
        email: parsedEmail,
        consultationFee: parsedFee,
        roomNumber: parsedRoom,
        licenseNumber: parsedLicense,
        status: parsedStatus,
        selectedDays: parsedDays,
        opdTimings: parsedTimings,
        dateOfJoining: parsedDoj,
        currentlyWorking: parsedCurrentlyWorking,
        lastWorkingDate: parsedLastWorkingDate,
      };
      setInitialSnapshot(normalizeDoctorValues(initialData));
    } else {
      setInitialSnapshot(null);
      setFirstName('');
      setLastName('');
      setGender('');
      setSpecialty(specialities[0] || 'Cardiology');
      setExperience(10);
      setQualification('');
      setPhone('');
      setEmail('');
      setDateOfJoining('');
      setCurrentlyWorking(true);
      setLastWorkingDate('');
      setConsultationFee(1000);
      setRoomNumber('OPD Suite 201');
      setLicenseNumber('');
      setOpdTimings('09:00 AM - 02:00 PM');
      setSelectedDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setStatus('On Duty');
      setInitialEditSnapshot(null);
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      setErrors({});
    }
  }, [editingDoctor, isDoctorModalOpen]);

  // Current normalized representation of form values
  const currentNormalizedValues = useMemo(() => {
    return normalizeDoctorValues({
      firstName,
      lastName,
      gender,
      specialty,
      experience,
      qualification,
      phone,
      email,
      consultationFee,
      roomNumber,
      licenseNumber,
      status,
      selectedDays,
      opdTimings,
      dateOfJoining,
      currentlyWorking,
      lastWorkingDate,
    });
  }, [
    firstName,
    lastName,
    gender,
    specialty,
    experience,
    qualification,
    phone,
    email,
    consultationFee,
    roomNumber,
    licenseNumber,
    status,
    selectedDays,
    opdTimings,
    dateOfJoining,
    currentlyWorking,
    lastWorkingDate,
  ]);

  // Track if any field has been modified compared to original snapshot
  const isChanged = useMemo(() => {
    if (!editingDoctor || !initialSnapshot) return false;
    const current = currentNormalizedValues;
    const keys = Object.keys(initialSnapshot);
    return keys.some((key) => current[key] !== initialSnapshot[key]);
  }, [editingDoctor, initialSnapshot, currentNormalizedValues]);

  // Live client-side validation of the current values (order = visual order in the form)
  const clientErrors = {};
  if (!firstName.trim()) clientErrors.firstName = 'First name is required';
  if (!gender) clientErrors.gender = 'Gender is required (Male, Female, or Other)';
  if (!specialty || !specialty.trim()) clientErrors.specialty = 'Medical department / speciality is required';
  if (experience === '' || experience === null || experience === undefined) clientErrors.experience = 'Experience is required';
  else if (isNaN(Number(experience)) || Number(experience) < 0 || Number(experience) > 70) clientErrors.experience = 'Experience must be between 0 and 70 years';
  if (!qualification.trim()) clientErrors.qualification = 'Medical qualification is required';

  const phoneError = validateIndianMobile(phone);
  if (phoneError) clientErrors.phone = phoneError;

  if (!email.trim()) clientErrors.email = 'Official email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) clientErrors.email = 'Enter a valid email address';

  // Employment Details validation
  if (!dateOfJoining || !dateOfJoining.trim()) {
    clientErrors.dateOfJoining = 'Date of Joining is required';
  }
  if (!currentlyWorking) {
    if (!lastWorkingDate || !lastWorkingDate.trim()) {
      clientErrors.lastWorkingDate = 'Last Working Day / Date of Relieving is required';
    } else if (dateOfJoining && lastWorkingDate.trim() < dateOfJoining.trim()) {
      clientErrors.lastWorkingDate = 'Relieving date cannot be earlier than Date of Joining';
    }
  }

  if (consultationFee === '' || consultationFee === null || consultationFee === undefined) clientErrors.consultationFee = 'Consultation fee is required';
  else if (isNaN(Number(consultationFee)) || Number(consultationFee) < 0) clientErrors.consultationFee = 'Consultation fee cannot be negative';

  if (!selectedDays || !Array.isArray(selectedDays) || selectedDays.length === 0) {
    clientErrors.selectedDays = 'Select at least one OPD day';
  }

  const opdTimingError = validateOpdTimings(opdTimings);
  if (opdTimingError) {
    clientErrors.opdTimings = opdTimingError;
  }

  if (!editingDoctor) {
    if (!username.trim()) clientErrors.username = 'Username is required';
    else if (username.trim().length < 3 || username.trim().length > 50) clientErrors.username = 'Username must be 3-50 characters';
    if (!password) clientErrors.password = 'Password is required';
    else if (password.length < 6) clientErrors.password = 'Password must be at least 6 characters';
    if (!confirmPassword) clientErrors.confirmPassword = 'Please confirm the password';
    else if (confirmPassword !== password) clientErrors.confirmPassword = 'Passwords do not match';
  } else if (password) {
    if (password.length < 6) clientErrors.password = 'Password must be at least 6 characters';
    if (confirmPassword !== password) clientErrors.confirmPassword = 'Passwords do not match';
  }

  // Edit mode: true once any editable field differs from what the form opened with
  const isEditDirty =
    Boolean(editingDoctor) &&
    initialEditSnapshot !== null &&
    editSnapshot({
      firstName, lastName, gender, specialty, experience, qualification, phone, email,
      consultationFee, roomNumber, licenseNumber, opdTimings, selectedDays, status,
    }) !== initialEditSnapshot;

  // Form validity check for button enable/disable and submit prevention
  const isFormValid = Object.keys(clientErrors).length === 0 && !isSubmitting;

  // Save changes button disabled status:
  // - In edit mode: disabled initially, disabled if no changes made, disabled if invalid, disabled while submitting
  // - In register mode: disabled if invalid or while submitting
  const isSaveDisabled = isSubmitting || !isFormValid || (Boolean(editingDoctor) && !isChanged);

  const {
    formRef,
    errors,
    markTouched,
    markDirty,
    attemptSubmit,
  } = useFormValidation({ isOpen: isDoctorModalOpen, clientErrors, serverErrors });

  if (!isDoctorModalOpen) return null;

  const handleClose = () => {
    setIsDoctorModalOpen(false);
    if (contextSetDoctorToEdit) contextSetDoctorToEdit(null);
  };

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day) => {
    markTouched('selectedDays');
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Edit: nothing changed, nothing to save
    if (editingDoctor && !isEditDirty) return;
    // attemptSubmit runs first so an invalid edit highlights and focuses the problem field
    if (!attemptSubmit() || !isFormValid) return;

    setIsSubmitting(true);
    try {
      const timings24 = parseTimeRangeTo24H(opdTimings);
      const cleanPhoneDigits = String(phone).replace(/\D/g, '').slice(-10);
      const cleanDoj = dateOfJoining.trim() || null;
      const cleanLwd = currentlyWorking ? null : (lastWorkingDate.trim() || null);

      if (editingDoctor) {
        const doctorKey = resolveDoctorKey(editingDoctor);
        const result = await updateDoctor(doctorKey, {
          name: `Dr. ${firstName.trim()}${lastName.trim() ? ` ${lastName.trim()}` : ''}`,
          firstName: firstName.trim(),
          lastName: lastName.trim() || null,
          gender,
          specialty: specialty.trim(),
          specialization: specialty.trim(),
          experience: Number(experience),
          yearsOfExperience: Number(experience),
          qualification: qualification.trim(),
          qualificationDegree: qualification.trim(),
          phone: cleanPhoneDigits,
          email: email.trim().toLowerCase(),
          consultationFee: Number(consultationFee),
          availableDays: selectedDays,
          opdStartTime: timings24.opdStartTime,
          opdEndTime: timings24.opdEndTime,
          opdTimings,
          roomNumber: roomNumber.trim() || null,
          opdCabin: roomNumber.trim() || null,
          status: mapDutyStatus(status),
          dutyStatus: mapDutyStatus(status),
          licenseNumber: licenseNumber.trim() || null,
          registrationNumber: licenseNumber.trim() || null,
          doctorCode: editingDoctor.doctorCode || null,
          dateOfJoining: cleanDoj,
          joiningDate: cleanDoj,
          currentlyWorking,
          lastWorkingDate: cleanLwd,
          relievingDate: cleanLwd,
        });

        if (result?.freshDoctor) {
          setInitialSnapshot(normalizeDoctorValues(result.freshDoctor));
        }
        handleClose();
      } else {
        await registerDoctor({
          name: `Dr. ${firstName.trim()}${lastName.trim() ? ` ${lastName.trim()}` : ''}`,
          firstName: firstName.trim(),
          lastName: lastName.trim() || null,
          gender,
          specialty,
          specialization: specialty,
          experience: Number(experience),
          yearsOfExperience: Number(experience),
          qualification: qualification.trim(),
          qualificationDegree: qualification.trim(),
          phone: `+91 ${cleanPhoneDigits}`,
          email: email.trim().toLowerCase(),
          consultationFee: Number(consultationFee),
          availableDays: selectedDays,
          opdStartTime: timings24.opdStartTime,
          opdEndTime: timings24.opdEndTime,
          opdTimings,
          roomNumber: roomNumber.trim(),
          opdCabin: roomNumber.trim(),
          status: mapDutyStatus(status),
          dutyStatus: mapDutyStatus(status),
          licenseNumber: licenseNumber.trim() || null,
          registrationNumber: licenseNumber.trim() || null,
          dateOfJoining: cleanDoj,
          joiningDate: cleanDoj,
          currentlyWorking,
          lastWorkingDate: cleanLwd,
          relievingDate: cleanLwd,
          username: username.trim(),
          password,
        });
        handleClose();
      }
    } catch (err) {
      // Map any backend field-level (422) errors onto the form
      if (err.fieldErrors) {
        const mappedErrors = { ...err.fieldErrors };
        if (err.fieldErrors.specialization) mappedErrors.specialty = err.fieldErrors.specialization;
        if (err.fieldErrors.yearsOfExperience) mappedErrors.experience = err.fieldErrors.yearsOfExperience;
        if (err.fieldErrors.qualificationDegree) mappedErrors.qualification = err.fieldErrors.qualificationDegree;
        if (err.fieldErrors.opdCabin) mappedErrors.roomNumber = err.fieldErrors.opdCabin;
        if (err.fieldErrors.dutyStatus) mappedErrors.status = err.fieldErrors.dutyStatus;
        if (err.fieldErrors.registrationNumber) mappedErrors.licenseNumber = err.fieldErrors.registrationNumber;
        if (err.fieldErrors.joiningDate) mappedErrors.dateOfJoining = err.fieldErrors.joiningDate;
        if (err.fieldErrors.dateOfJoining) mappedErrors.dateOfJoining = err.fieldErrors.dateOfJoining;
        if (err.fieldErrors.relievingDate) mappedErrors.lastWorkingDate = err.fieldErrors.relievingDate;
        if (err.fieldErrors.lastWorkingDate) mappedErrors.lastWorkingDate = err.fieldErrors.lastWorkingDate;
        setErrors((prev) => ({ ...prev, ...mappedErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shrink-0">
              <Stethoscope className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:base font-bold text-white leading-tight truncate">
                {editingDoctor ? 'Edit Doctor Profile · Lunar Hospitals' : 'Doctor Registration · Lunar Hospitals'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                {editingDoctor
                  ? `Editing Specialist Physician (${editingDoctor.doctorCode || editingDoctor.name})`
                  : 'Register Specialist Physician & Faculty (NMC / State Council)'}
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
          className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0"
        >
          {/* Main Credentials */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                Doctor Credentials & Speciality
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  required
                  maxLength={50}
                  placeholder="e.g. Radhakrishnan"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (serverErrors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.firstName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.firstName && <p className="text-[11px] text-rose-500 mt-1">{errors.firstName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Last Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={50}
                  placeholder="e.g. K."
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              {/* Gender Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <select
                  name="gender"
                  value={gender}
                  onChange={(e) => {
                    setGender(e.target.value);
                    if (serverErrors.gender) setErrors((prev) => ({ ...prev, gender: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium ${errors.gender ? 'border-rose-400 bg-rose-50/20 text-rose-900' : 'border-slate-200 focus:border-teal-600 text-slate-800'
                    }`}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && <p className="text-[11px] text-rose-500 mt-1">{errors.gender}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Medical Department / Speciality <span className="text-rose-500">*</span>
                  </label>
                  {isLoadingSpecialities && (
                    <span className="text-[10px] text-teal-600 flex items-center gap-1 font-medium">
                      <Loader2 className="w-3 h-3 animate-spin" /> Loading...
                    </span>
                  )}
                </div>
                <select
                  name="specialty"
                  value={specialty}
                  disabled={isLoadingSpecialities}
                  onChange={(e) => {
                    setSpecialty(e.target.value);
                    if (serverErrors.specialty) setErrors((prev) => ({ ...prev, specialty: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium ${
                    errors.specialty || specialitiesError ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                  } ${isLoadingSpecialities ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {isLoadingSpecialities ? (
                    <option value="">Loading specialities from server...</option>
                  ) : specialitiesError ? (
                    <option value="">Error loading specialities</option>
                  ) : specialities.length === 0 ? (
                    <option value="">No specialities available</option>
                  ) : (
                    <>
                      <option value="">Select Speciality</option>
                      {specialty && !specialities.includes(specialty) && (
                        <option value={specialty}>{specialty}</option>
                      )}
                      {specialities.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {errors.specialty && <p className="text-[11px] text-rose-500 mt-1">{errors.specialty}</p>}
                {specialitiesError && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{specialitiesError}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Experience (Years) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="experience"
                  min="0"
                  max="60"
                  required
                  placeholder="e.g. 14"
                  value={experience}
                  onChange={(e) => {
                    setExperience(e.target.value);
                    if (serverErrors.experience) setErrors((prev) => ({ ...prev, experience: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-mono ${errors.experience ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.experience && <p className="text-[11px] text-rose-500 mt-1">{errors.experience}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Qualification / Degrees <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="qualification"
                  required
                  placeholder="e.g. MBBS, MD (Medicine), DM (Cardiology, AIIMS)"
                  value={qualification}
                  onChange={(e) => {
                    setQualification(e.target.value);
                    if (serverErrors.qualification) setErrors((prev) => ({ ...prev, qualification: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.qualification ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.qualification && <p className="text-[11px] text-rose-500 mt-1">{errors.qualification}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number (+91) <span className="text-rose-500">*</span>
                </label>
                <PhoneInput
                  name="phone"
                  value={phone}
                  onChange={(digits) => {
                    setPhone(digits);
                    if (serverErrors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  error={errors.phone}
                />
                {errors.phone && <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={150}
                  placeholder="doctor.name@lunarhospitals.in"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (serverErrors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>}
              </div>
            </div>
          </div>

          {/* Section: Employment Details */}
          <div className="pt-2">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                Employment Details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Date of Joining (DOJ) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date of Joining <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    name="dateOfJoining"
                    required
                    value={dateOfJoining}
                    onChange={(e) => {
                      setDateOfJoining(e.target.value);
                      if (serverErrors.dateOfJoining) setErrors((prev) => ({ ...prev, dateOfJoining: '' }));
                    }}
                    className={`w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium ${
                      errors.dateOfJoining ? 'border-rose-400 bg-rose-50/20 text-rose-900' : 'border-slate-200 focus:border-teal-600 text-slate-800'
                    }`}
                  />
                </div>
                {errors.dateOfJoining && <p className="text-[11px] text-rose-500 mt-1">{errors.dateOfJoining}</p>}
              </div>

              {/* Empty column placeholder to maintain grid alignment */}
              <div className="hidden sm:block" />

              {/* Currently Working Checkbox & Last Working Day Row */}
              <div className="sm:col-span-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                  <div className={!currentlyWorking ? "sm:pt-6 pt-1.5" : "pt-1.5"}>
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        name="currentlyWorking"
                        checked={currentlyWorking}
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          setCurrentlyWorking(isChecked);
                          if (isChecked) {
                            setLastWorkingDate('');
                            if (serverErrors.lastWorkingDate) setErrors((prev) => ({ ...prev, lastWorkingDate: '' }));
                          }
                        }}
                        className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700">Currently Working</span>
                    </label>
                  </div>

                  {!currentlyWorking && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Last Working Day / Date of Relieving <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          name="lastWorkingDate"
                          required={!currentlyWorking}
                          min={dateOfJoining || undefined}
                          value={lastWorkingDate}
                          onChange={(e) => {
                            setLastWorkingDate(e.target.value);
                            if (serverErrors.lastWorkingDate) setErrors((prev) => ({ ...prev, lastWorkingDate: '' }));
                          }}
                          className={`w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium ${
                            errors.lastWorkingDate ? 'border-rose-400 bg-rose-50/20 text-rose-900' : 'border-slate-200 focus:border-teal-600 text-slate-800'
                          }`}
                        />
                      </div>
                      {errors.lastWorkingDate && <p className="text-[11px] text-rose-500 mt-1">{errors.lastWorkingDate}</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: OPD Roster, Consultation & Logistics */}
          <div className="pt-2">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                OPD Roster & Consultation Fee (₹ INR)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Consultation Fee (₹ INR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">₹</span>
                  <input
                    type="number"
                    name="consultationFee"
                    min="0"
                    step="50"
                    value={consultationFee}
                    onChange={(e) => {
                      setConsultationFee(e.target.value);
                      if (serverErrors.consultationFee) setErrors((prev) => ({ ...prev, consultationFee: '' }));
                    }}
                    className={`w-full pl-7 pr-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-mono font-bold ${errors.consultationFee ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                      }`}
                  />
                </div>
                {errors.consultationFee && <p className="text-[11px] text-rose-500 mt-1">{errors.consultationFee}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  OPD Cabin / Room No.
                </label>
                <input
                  type="text"
                  placeholder="OPD Suite 204"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Duty Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="On Duty">On Duty</option>
                  <option value="Available">Available</option>
                  <option value="In Surgery">In Surgery</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Available OPD Days <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {daysOfWeek.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${isSelected
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                {errors.selectedDays && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.selectedDays}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  OPD Timings Slot <span className="text-rose-500">*</span>
                </label>
                <TimeRangePicker
                  value={opdTimings}
                  onChange={(val) => {
                    setOpdTimings(val);
                    markTouched('opdTimings');
                    if (serverErrors.opdTimings) setErrors((prev) => ({ ...prev, opdTimings: '' }));
                  }}
                  error={Boolean(errors.opdTimings)}
                />
                {errors.opdTimings && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.opdTimings}</span>
                  </p>
                )}
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State Medical Council / NMC Registration Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. KMC/84210/2014, TSMC/77192/2012, or NMC-54289"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Doctor Portal Login Credentials */}
          {!editingDoctor ? (
            <div className="p-4 bg-slate-900/[0.03] rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-200">
                <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                  Doctor Registration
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
                    placeholder="e.g. radhakrishnan.k"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (serverErrors.username) setErrors((prev) => ({ ...prev, username: '' }));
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
                      if (serverErrors.password) setErrors((prev) => ({ ...prev, password: '' }));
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
                      if (serverErrors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                    }}
                    className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                      }`}
                  />
                  {errors.confirmPassword && <p className="text-[11px] text-rose-500 mt-1">{errors.confirmPassword}</p>}
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2">
                These credentials create the doctor's login for the doctor portal (same username/password they'll use at /login).
              </p>
            </div>
          ) : (
            <div className="p-3 bg-teal-50/40 rounded-xl border border-teal-100 flex items-center justify-between text-xs">
              <span className="text-teal-900 font-medium">
                Portal Login: <strong className="font-mono">{username || editingDoctor?.username || 'Existing Account'}</strong>
              </span>
              <span className="text-[11px] text-teal-700">Account credentials are preserved</span>
            </div>
          )}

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
disabled={isSaveDisabled}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {isSubmitting
                ? 'Saving...'
                : editingDoctor
                  ? 'Save Doctor Changes'
                  : 'Register Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

