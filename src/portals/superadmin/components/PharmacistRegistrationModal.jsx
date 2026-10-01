import React, { useState } from 'react';
import { X, Pill, CheckCircle2 } from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { PhoneInput } from './PhoneInput.jsx';
import { TimeRangePicker } from './TimeRangePicker.jsx';

export const PharmacistRegistrationModal = () => {
  const {
    isPharmacistModalOpen,
    setIsPharmacistModalOpen,
    registerPharmacist
  } = useHMS();

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [shiftTimings, setShiftTimings] = useState('09:00 AM - 05:00 PM');

  // Pharmacist portal login credentials
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isPharmacistModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!name.trim()) newErrors.name = 'Pharmacist name is required';
    if (phone.length !== 10) newErrors.phone = 'Enter a valid 10-digit mobile number';
    if (!shiftTimings.trim()) newErrors.shiftTimings = 'Shift timings are required';
    if (username.trim().length < 3 || username.trim().length > 50) newErrors.username = 'Username must be 3-50 characters';
    if (!email.trim()) newErrors.email = 'Login email is required';
    if (!password || password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (confirmPassword !== password) newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await registerPharmacist({
        name: name.trim(),
        phone: `+91 ${phone}`,
        email: email.trim(),
        shiftTimings: shiftTimings.trim(),
        username: username.trim(),
        password,
      });

      setIsPharmacistModalOpen(false);
    } catch (err) {
      // registerPharmacist already surfaced a toast; map any field-level (422) errors onto the form.
      if (err.fieldErrors) setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">Pharmacist Registration · Lunar Hospitals</h2>
              <p className="text-xs text-slate-300">
                Register Central Pharmacy & Dispensary Staff
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsPharmacistModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Section 1: Pharmacist Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                Pharmacist Details & Shift
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anjali Nair"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    errors.name ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                  }`}
                />
                {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number (+91) <span className="text-rose-500">*</span>
                </label>
                <PhoneInput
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
                  required
                  maxLength={150}
                  placeholder="pharmacist@lunarhospitals.in"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                  }`}
                />
                {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shift Timings <span className="text-rose-500">*</span>
                </label>
                <TimeRangePicker value={shiftTimings} onChange={setShiftTimings} />
                {errors.shiftTimings && <p className="text-[11px] text-rose-500 mt-1">{errors.shiftTimings}</p>}
              </div>
            </div>
          </div>

          {/* Section 2: Pharmacist Portal Login Credentials */}
          <div className="p-4 bg-slate-900/[0.03] rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                Pharmacist Portal Login Credentials
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={50}
                  placeholder="e.g. anjali.nair"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                  }}
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    errors.username ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                  }`}
                />
                {errors.username && <p className="text-[11px] text-rose-500 mt-1">{errors.username}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    errors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                  }`}
                />
                {errors.password && <p className="text-[11px] text-rose-500 mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                  className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                    errors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
                  }`}
                />
                {errors.confirmPassword && <p className="text-[11px] text-rose-500 mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-2">
              These credentials create the pharmacist's login for the pharmacist portal (same username/password they'll use at /login).
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsPharmacistModalOpen(false)}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSubmitting ? 'Registering...' : 'Register Pharmacist at Lunar Hospitals'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
