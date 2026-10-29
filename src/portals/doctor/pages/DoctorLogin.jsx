import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { Link, useNavigate } from 'react-router-dom';
import { DOCTORS_DATA } from '../../../features/doctors/data/doctors';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  Activity,
  UserCheck,
  Zap,
} from 'lucide-react';

// Dynamic Doctor Demo Options (Live Backend API + Hospital Specialists)
const DEMO_DOCTORS = [
  {
    id: 'dr-radhakrishnan',
    name: 'Dr. Radhakrishnan K',
    speciality: 'Cardiology',
    title: 'Senior Consultant Cardiologist',
    username: 'radhakrishnan.k',
    password: 'Doctor@123',
    isLiveApi: true,
    badge: 'Live Backend API',
    image: '/assets/doctor-profile.png',
  },
  ...DOCTORS_DATA.map((doc) => ({
    ...doc,
    isLiveApi: false,
    badge: doc.specialityId || 'Specialist',
  })),
];

export const DoctorLogin = () => {
  const { login, resetPassword, isAuthenticated } = useDoctorStore();
  const navigate = useNavigate();

  // If already authenticated, directly navigate to doctor portal
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/portal/doctor');
    }
  }, [isAuthenticated, navigate]);

<<<<<<< HEAD
  const [selectedDoctorIndex, setSelectedDoctorIndex] = useState(0);
  const activeDemoDoctor = DEMO_DOCTORS[selectedDoctorIndex] || DEMO_DOCTORS[0];

  const [emailOrPhone, setEmailOrPhone] = useState('radhakrishnan.k');
  const [password, setPassword] = useState('Doctor@123');
=======
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
>>>>>>> origin/development_code
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

<<<<<<< HEAD
  // Dynamic doctor selection changes
  const handleSelectDoctor = (index) => {
    setSelectedDoctorIndex(index);
    const doc = DEMO_DOCTORS[index];
    if (doc) {
      if (doc.isLiveApi) {
        setEmailOrPhone('radhakrishnan.k');
        setPassword('Doctor@123');
      } else {
        setEmailOrPhone(`${doc.id.replace('dr-', '')}@lunarhospitals.com`);
        setPassword('LunarDoc2026!');
      }
    }
  };

=======
>>>>>>> origin/development_code
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!emailOrPhone.trim() || !password.trim()) {
      setErrorMessage('Please enter both registered doctor ID/email and password.');
      return;
    }

    setIsLoading(true);
    try {
      await login(emailOrPhone.trim(), password, { allowFallbackOnNetworkError: true });
      navigate('/portal/doctor');
    } catch (err) {
      setErrorMessage(err.message || 'Doctor login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillCareSphereCredentials = () => {
    setEmailOrPhone('radhakrishnan.k');
    setPassword('Doctor@123');
    setErrorMessage('');
  };

  /**
   * handleQuickDemo: Logs in dynamically with the chosen doctor's name, specialization,
   * and clinical data (either via live API or dynamic clinical doctor metadata).
   */
  const handleQuickDemo = async (customDoctor = null) => {
    setIsLoading(true);
    setErrorMessage('');

    // Dynamic doctor data resolution
    const targetDoc =
      customDoctor && typeof customDoctor === 'object' && customDoctor.name
        ? customDoctor
        : activeDemoDoctor;

    try {
      if (targetDoc.isLiveApi || targetDoc.username === 'radhakrishnan.k') {
        // 1. Live Backend API Login (CareSphere HIMS / DevTunnel)
        await login(targetDoc.username || 'radhakrishnan.k', targetDoc.password || 'Doctor@123', {
          allowFallbackOnNetworkError: true,
          doctorData: targetDoc,
        });
      } else {
        // 2. Dynamic Clinical Doctor Data Login (using doctor's specific metadata)
        const dynamicDoctorPayload = {
          id: targetDoc.id || `dr-${targetDoc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
          name: targetDoc.name,
          firstName: targetDoc.name.replace(/^Dr\.\s*/, '').split(' ')[0] || targetDoc.name,
          lastName: targetDoc.name.replace(/^Dr\.\s*/, '').split(' ').slice(1).join(' ') || '',
          title: targetDoc.title || 'Consultant Physician',
          specialization: targetDoc.speciality || targetDoc.specialization || 'General Medicine',
          department: targetDoc.speciality || targetDoc.department || 'General Medicine',
          departmentId: targetDoc.specialityId || 'general',
          qualifications: targetDoc.qualifications || ['MD', 'DM'],
          qualificationDegree: Array.isArray(targetDoc.qualifications)
            ? targetDoc.qualifications.join(', ')
            : targetDoc.qualifications || 'MBBS, MD',
          yearsOfExperience: targetDoc.experience || 12,
          experienceYears: targetDoc.experience || 12,
          email: `${(targetDoc.id || 'doctor').replace('dr-', '')}@lunarhospitals.com`,
          phone: '+91 98765 43210',
          availableDays: targetDoc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          avatar: targetDoc.image || targetDoc.avatar || '/assets/doctor-profile.png',
          bio: targetDoc.bio || '',
          languages: targetDoc.languages || ['English', 'Hindi'],
          rating: targetDoc.rating || 4.9,
          status: 'On Duty',
          dutyStatus: 'On Duty',
          roomNumber: 'OPD Suite 302',
          opdCabin: 'OPD Suite 302',
          consultationFee: 1000,
        };

        await login(dynamicDoctorPayload.email, 'LunarDoc2026!', {
          isDemo: true,
          doctorData: dynamicDoctorPayload,
        });
      }

      navigate('/portal/doctor');
    } catch (err) {
      setErrorMessage(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    resetPassword(forgotEmail);
    setForgotSuccess(true);
    setTimeout(() => {
      setIsForgotModalOpen(false);
      setForgotSuccess(false);
      setForgotEmail('');
    }, 2000);
  };

  const handleQuickDemo=()=>{
    
  }

  return (
    <div className="min-h-screen bg-[#f8fcfb] flex flex-col justify-center items-center py-12 px-4 sm:px-6 relative overflow-hidden font-sans">
      {/* Subtle Background Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none select-none opacity-[0.03] overflow-hidden">
        <h1 className="text-[14rem] font-black text-gray-900 tracking-tighter">
          CLINICAL
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Header Branding */}
        <div className="text-center mb-8">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 3 }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-3xl bg-teal-800 text-teal-200 shadow-md shadow-teal-900/15 mb-4"
          >
            <Activity className="w-8 h-8" />
          </motion.div>

          <div className="inline-block px-3 py-1 rounded-full border border-teal-200 bg-teal-50 text-teal-800 text-[11px] font-bold uppercase tracking-widest mb-2">
            Physician & Consultant Workstation
          </div>

          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            Doctor Portal Login
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
            Authorized medical practitioner access for inpatient rounds, OPD consultations, and EMR records.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white p-7 sm:p-8 rounded-3xl shadow-[0_12px_40px_rgb(0,0,0,0.06)] border border-gray-100">
          {/* Quick Doctor Selector Carousel / Tabs */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Select Physician Profile:
              </span>
              <span className="text-[10px] text-teal-700 font-semibold">
                {DEMO_DOCTORS.length} Available
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar -mx-1 px-1">
              {DEMO_DOCTORS.map((doc, idx) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => handleSelectDoctor(idx)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                    selectedDoctorIndex === idx
                      ? 'bg-teal-800 text-white border-teal-800 shadow-2xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {doc.name.replace('Dr. ', '')}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Demo One-Click Direct Access with Dynamic Doctor Name Data */}
          <div className="mb-6 p-4 bg-gradient-to-r from-teal-50 via-emerald-50 to-teal-50 border border-teal-200/90 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-teal-800 text-teal-200 flex items-center justify-center shrink-0 overflow-hidden border border-teal-700">
                {activeDemoDoctor.image ? (
                  <img
                    src={activeDemoDoctor.image}
                    alt={activeDemoDoctor.name}
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/doctor-profile.png';
                    }}
                  />
                ) : (
                  <Stethoscope className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-teal-950 truncate">
                  {activeDemoDoctor.name}
                </p>
                <p className="text-[10px] text-teal-700 truncate">
                  {activeDemoDoctor.speciality || activeDemoDoctor.specialization || 'Cardiology'} • {activeDemoDoctor.badge}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={fillCareSphereCredentials}
                className="text-[11px] font-bold bg-white text-teal-800 border border-teal-200 hover:bg-teal-50 px-3 py-2 rounded-xl transition-all cursor-pointer"
              >
                Fill Credentials
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => handleQuickDemo(activeDemoDoctor)}
                className="w-full sm:w-auto text-xs font-black bg-teal-800 hover:bg-teal-900 text-white px-4 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Instant Enter</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email / Doctor ID */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Doctor Username or Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="e.g. radhakrishnan.k or doctor@hospital.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-700 text-xs text-gray-900 placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-[11px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your physician password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-700 text-xs text-gray-900 placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-teal-800 hover:bg-teal-900 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider shadow-md shadow-teal-900/10 transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Validating Credentials...</span>
                </>
              ) : (
                <>
                  <span>Access Clinical Workstation</span>
                  <ArrowRight className="w-4 h-4 text-teal-200" />
                </>
              )}
            </motion.button>
          </form>

          {/* Security footnote */}
          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
            <span className="flex items-center gap-1 font-semibold text-gray-600">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" /> HIPAA / NABH Compliant
            </span>
            <span className="font-mono">SSL 256-Bit</span>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <Link
            to="/login"
            className="text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors inline-flex items-center gap-1"
          >
            ← Switch to Patient / Staff Portal
          </Link>
        </div>
      </motion.div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {isForgotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsForgotModalOpen(false)}
              className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 z-10 border border-gray-100"
            >
              <h3 className="text-base font-extrabold text-gray-900 mb-1">
                Reset Physician Credentials
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Enter your registered hospital email. A secure 6-digit OTP verification code will be dispatched.
              </p>

              {forgotSuccess ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs font-bold text-center border border-emerald-200">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1.5" />
                  Password reset token sent to your email!
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-3">
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="doctor.name@lunarhospitals.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-teal-700"
                  />
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotModalOpen(false)}
                      className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-xl font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="px-4 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                    >
                      Send OTP Token
                    </motion.button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
