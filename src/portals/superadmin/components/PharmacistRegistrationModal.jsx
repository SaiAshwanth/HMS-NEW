import React, { useState } from 'react';
import { X, Pill, CheckCircle2, AlertCircle, Clock, Shield, User, Phone, Mail, Lock } from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { validateShiftTimes } from '../../../services/pharmacistService.js';
import { validateHumanName, createNameFieldHandlers, validateIndianMobile } from '../utils/doctorFormValidation.js';
import { useFormValidation } from '../hooks/useFormValidation.js';
import { PasswordInput } from './PasswordInput.jsx';
import { PhoneInput } from './PhoneInput.jsx';

export const PharmacistRegistrationModal = () => {
  const {
    isPharmacistModalOpen,
    setIsPharmacistModalOpen,
    registerPharmacist
  } = useHMS();

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [shiftStartTime, setShiftStartTime] = useState('09:00');
  const [shiftEndTime, setShiftEndTime] = useState('17:00');

  // Pharmacist portal login credentials
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Backend (server-side) field errors; client-side errors are derived live below
  const [serverErrors, setErrors] = useState({});
  const [nameInputErrors, setNameInputErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live client-side validation of the current values (order = visual order in the form)
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const clientErrors = {};
  const firstNameErr = validateHumanName(firstName, 'First name', { required: true, maxLength: 75 });
  if (firstNameErr) clientErrors.firstName = firstNameErr;

  const lastNameErr = validateHumanName(lastName, 'Last name', { required: false, maxLength: 75 });
  if (lastNameErr) clientErrors.lastName = lastNameErr;

  const phoneErr = validateIndianMobile(phone);
  if (phoneErr) clientErrors.phone = phoneErr;
  if (!email.trim()) clientErrors.email = 'Login email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) clientErrors.email = 'Enter a valid email address';
  if (!shiftStartTime) clientErrors.shiftStartTime = 'Shift start time is required';
  if (!shiftEndTime) clientErrors.shiftEndTime = 'Shift end time is required';
  if (shiftStartTime && shiftEndTime) {
    // 24-hr shift times validation
    const timeCheck = validateShiftTimes(shiftStartTime, shiftEndTime);
    if (!timeCheck.valid) clientErrors.shiftEndTime = timeCheck.error;
  }
  if (!username.trim()) clientErrors.username = 'Username is required';
  else if (username.trim().length < 3 || username.trim().length > 50) clientErrors.username = 'Username must be 3-50 characters';
  if (!password) clientErrors.password = 'Password is required';
  else if (password.length < 6 || password.length > 128) clientErrors.password = 'Password must be 6-128 characters';
  if (!confirmPassword) clientErrors.confirmPassword = 'Please confirm the password';
  else if (confirmPassword !== password) clientErrors.confirmPassword = 'Passwords do not match';

  // Form validity check for button enable/disable and submit prevention
  const isFormValid =
    Object.keys(clientErrors).length === 0 &&
    Boolean(firstName.trim()) &&
    cleanPhone.length === 10 &&
    Boolean(email.trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    Boolean(shiftStartTime) &&
    Boolean(shiftEndTime) &&
    Boolean(username.trim()) &&
    username.trim().length >= 3 &&
    username.trim().length <= 50 &&
    Boolean(password) &&
    password.length >= 6 &&
    password.length <= 128 &&
    confirmPassword === password &&
    !isSubmitting;

  const {
    formRef,
    errors,
    markTouched,
    markDirty,
    attemptSubmit,
  } = useFormValidation({ isOpen: isPharmacistModalOpen, clientErrors, serverErrors });

  const firstNameError =
    nameInputErrors.firstName ||
    errors.firstName ||
    (firstName.trim() ? clientErrors.firstName : '');
  const lastNameError =
    nameInputErrors.lastName ||
    errors.lastName ||
    (lastName.trim() ? clientErrors.lastName : '');

  const firstNameHandlers = createNameFieldHandlers({
    field: 'firstName',
    label: 'First name',
    value: firstName,
    setValue: setFirstName,
    setBlockedError: setNameInputErrors,
    onClearServerError: () => {
      if (serverErrors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }));
    },
    onDirty: markDirty,
  });

  const lastNameHandlers = createNameFieldHandlers({
    field: 'lastName',
    label: 'Last name',
    value: lastName,
    setValue: setLastName,
    setBlockedError: setNameInputErrors,
    onClearServerError: () => {
      if (serverErrors.lastName) setErrors((prev) => ({ ...prev, lastName: '' }));
    },
    onDirty: markDirty,
  });

  if (!isPharmacistModalOpen) return null;

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setShiftStartTime('09:00');
    setShiftEndTime('17:00');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setNameInputErrors({});
    setGeneralError(null);
  };

  const handleClose = () => {
    resetForm();
    setIsPharmacistModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);

    // Prevent submission if form is invalid
    if (!attemptSubmit() || !isFormValid) return;

    setIsSubmitting(true);
    try {
      await registerPharmacist({
        firstName: firstName.trim(),
        lastName: lastName.trim() || null,
        phone: cleanPhone,
        email: email.trim(),
        shiftStartTime: shiftStartTime.trim(),
        shiftEndTime: shiftEndTime.trim(),
        username: username.trim(),
        password,
      });

      handleClose();
    } catch (err) {
      // Map field errors (e.g., from 422 errors: [{ field, message }])
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setGeneralError(err.message || 'Failed to complete pharmacist registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md shrink-0">
              <Pill className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight truncate">Pharmacist Registration · Lunar Hospitals</h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Create Login Account & Clinical Pharmacist Profile (CareSphere HIMS API)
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
          {generalError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Registration Alert</p>
                <p className="text-[11px] mt-0.5 text-rose-700">{generalError}</p>
              </div>
            </div>
          )}

          {/* Section 1: Pharmacist Clinical Profile */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                Step 1: Clinical Profile Information (POST /superadmin/pharmacists)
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
                  maxLength={75}
                  placeholder="e.g. Asha"
                  value={firstName}
                  onKeyDown={firstNameHandlers.onKeyDown}
                  onPaste={firstNameHandlers.onPaste}
                  onChange={firstNameHandlers.onChange}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${firstNameError ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {firstNameError && <p className="text-[11px] text-rose-500 mt-1">{firstNameError}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Last Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="lastName"
                  maxLength={75}
                  placeholder="e.g. Reddy"
                  value={lastName}
                  onKeyDown={lastNameHandlers.onKeyDown}
                  onPaste={lastNameHandlers.onPaste}
                  onChange={lastNameHandlers.onChange}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${lastNameError ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {lastNameError && <p className="text-[11px] text-rose-500 mt-1">{lastNameError}</p>}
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
                  Official Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={150}
                  placeholder="asha.reddy@test.com"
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

              {/* 24-Hour Shift Timings */}
              <div className="sm:col-span-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  Assigned Shift Timings (HH:mm 24-Hour Format) <span className="text-rose-500">*</span>
                </span>
                <p className="text-[11px] text-slate-500">
                  Duty hours are saved in 24-hour time notation. Shift end time must be later than start time.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Shift Start (e.g. 09:00)
                    </label>
                    <input
                      type="time"
                      name="shiftStartTime"
                      required
                      value={shiftStartTime}
                      onChange={(e) => {
                        setShiftStartTime(e.target.value);
                        if (errors.shiftEndTime) setErrors((prev) => ({ ...prev, shiftEndTime: '' }));
                        if (errors.shiftStartTime) setErrors((prev) => ({ ...prev, shiftStartTime: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs font-mono bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.shiftStartTime ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                        }`}
                    />
                    {errors.shiftStartTime && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.shiftStartTime}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Shift End (e.g. 17:00)
                    </label>
                    <input
                      type="time"
                      name="shiftEndTime"
                      required
                      value={shiftEndTime}
                      onChange={(e) => {
                        setShiftEndTime(e.target.value);
                        if (errors.shiftEndTime) setErrors((prev) => ({ ...prev, shiftEndTime: '' }));
                      }}
                      className={`w-full px-3 py-2 text-xs font-mono bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.shiftEndTime ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                        }`}
                    />
                    {errors.shiftEndTime && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.shiftEndTime}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Pharmacist Portal Login Credentials */}
          <div className="p-4 bg-slate-900/[0.03] rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                Pharmacist Registration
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
                  placeholder="e.g. pharm3"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-mono ${errors.username ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.username && <p className="text-[11px] text-rose-500 mt-1">{errors.username}</p>}
                <p className="text-[10px] text-slate-400 mt-0.5">3-50 chars</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Portal Password <span className="text-rose-500">*</span>
                </label>
                <PasswordInput
                  name="password"
                  required
                  minLength={6}
                  maxLength={128}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.password && <p className="text-[11px] text-rose-500 mt-1">{errors.password}</p>}
                <p className="text-[10px] text-slate-400 mt-0.5">6-128 chars</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <PasswordInput
                  name="confirmPassword"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${errors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                    }`}
                />
                {errors.confirmPassword && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50 text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Registering Pharmacist...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Register Pharmacist</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PharmacistRegistrationModal;
