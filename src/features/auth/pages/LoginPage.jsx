import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';
import { useDoctorStore } from '../../../portals/doctor/stores/useDoctorStore';
import { Stethoscope, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (credentials) => {
    try {
      await login(credentials.email, credentials.password, credentials.role);
      
      if (credentials.role === 'doctor') {
        useDoctorStore.getState().login(credentials.email, credentials.password);
      }
      
      // Dynamically navigate to the respective role portal path
      navigate(`/portal/${credentials.role}`, { replace: true });
      
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fcfb] flex flex-col items-center pt-24 px-4 relative overflow-hidden">
      
      <div className="absolute top-20 left-0 w-full text-center pointer-events-none select-none opacity-5 overflow-hidden">
        <h1 className="text-[12rem] font-black tracking-tighter text-gray-900 whitespace-nowrap">
          PORTAL ACCESS
        </h1>
      </div>

      <div className="relative z-10 w-full max-w-4xl text-center mb-6">
        <div className="inline-block px-4 py-1 rounded-full border border-teal-200 bg-teal-50 text-teal-800 text-xs font-bold uppercase tracking-widest mb-3">
          <span className="mr-2">🔒</span> Secure Portal Access
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-black text-[#0f2130] tracking-tight mb-3 uppercase">
          ACCESS YOUR <span className="text-teal-700">DASHBOARD.</span>
        </h1>
        
        <p className="text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
          Please select your authorized role and enter your credentials to access the secure Lunar Hospitals network.
        </p>
      </div>

      {/* Direct 1-Click Access for Doctors */}
      <div className="relative z-10 w-full max-w-2xl mx-auto mb-5">
        <div className="p-4 bg-gradient-to-r from-teal-50 via-emerald-50 to-teal-50 border border-teal-200/90 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-teal-200 flex items-center justify-center shrink-0 shadow-sm">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-teal-950 text-sm flex items-center gap-2">
                <span>Physician & Consultant Workstation</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-teal-800/80 text-xs mt-0.5">
                Immediate access for Dr. Samatha Arora (Chief of Cardiology)
              </p>
            </div>
          </div>

          <Link
            to="/portal/doctor"
            className="w-full sm:w-auto px-5 py-2.5 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 shadow-md shadow-teal-900/15 transition-all cursor-pointer shrink-0"
          >
            <span>Open Doctor Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="relative z-10 w-full">
        {error && (
          <div className="max-w-lg mx-auto mb-3 p-3 bg-red-50 text-red-700 text-sm font-semibold rounded-lg text-center border border-red-100">
            {error}
          </div>
        )}
        
        <LoginForm onSubmit={handleLoginSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default LoginPage;