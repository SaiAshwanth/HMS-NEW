import React, { useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';
import { useDoctorStore } from '../../../portals/doctor/stores/useDoctorStore';

const LoginPage = () => {
  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;
  const user = typeof window !== 'undefined' ? (() => {
    try {
      const u = sessionStorage.getItem('authUser');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  })() : null;
  const storedRole = typeof window !== 'undefined' ? (user?.role || localStorage.getItem('role')) : null;

  const getRolePortalPath = (role) => {
    const r = String(role || '').toLowerCase();
    if (r === 'superadmin' || r === 'super_admin') return '/portal/super_admin';
    if (r === 'admin') return '/portal/admin';
    if (r === 'doctor') return '/portal/doctor';
    if (r === 'pharmacist') return '/portal/pharmacist';
    if (r === 'patient') return '/portal/patient';
    if (r === 'staff') return '/portal/staff';
    if (r) return `/portal/${r}`;
    return '/portal/doctor';
  };

  useEffect(() => {
    if (token) {
      const targetPortal = getRolePortalPath(storedRole);
      navigate(targetPortal, { replace: true });
    }
  }, [token, storedRole, navigate]);

  if (token) {
    const targetPortal = getRolePortalPath(storedRole);
    return <Navigate to={targetPortal} replace />;
  }

  const handleLoginSubmit = async (credentials) => {
    try {
      const response = await login(credentials.email, credentials.password, credentials.role);

      const resolvedRole =
        response?.user?.role ||
        response?.role ||
        response?.user?.roleName ||
        credentials?.role;

      if (resolvedRole?.toLowerCase() === 'doctor') {
        useDoctorStore.getState().login(credentials.email, credentials.password);
      }
      // Dynamically navigate to the respective role portal path with replace: true
      const targetPortal = getRolePortalPath(resolvedRole);
      navigate(targetPortal, { replace: true });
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

      <div className="relative z-10 w-full">
        {error && (
          <div className="max-w-lg mx-auto mb-3 p-3 bg-red-50 text-red-700 text-sm font-semibold rounded-lg text-center border border-red-100">
            {error}
          </div>
        )}

        <LoginForm
          onSubmit={handleLoginSubmit}
          isLoading={isLoading}
          onRoleChange={() => clearError?.()}
        />
      </div>
    </div>
  );
};

export default LoginPage;
