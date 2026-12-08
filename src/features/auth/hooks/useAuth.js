
import { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { clearInFlightRequests } from '../../../axios/axios';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      const savedUser = sessionStorage.getItem('authUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleAuthChange = () => {
      try {
        const savedUser = sessionStorage.getItem('authUser');
        setUser(savedUser ? JSON.parse(savedUser) : null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleAuthChange);
    window.addEventListener('auth-change', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('auth-change', handleAuthChange);
    };
  }, []);

  const login = async (email, password, role = null) => {
    setIsLoading(true);
    setError(null);

    try {
      // role = null means Admin / SuperAdmin common login
      // Otherwise, selected role API will be called.
      const response = await authService.login(
        email,
        password,
        role
      );

      const userRole =
        response?.user?.role ||
        response?.role ||
        response?.user?.roleName;

      if (!userRole) {
        throw new Error('User role was not returned by the server.');
      }

      if (!response?.token) {
        throw new Error('Authentication token was not returned.');
      }

      const userData = {
        ...response.user,
        role: userRole,
      };

      setUser(userData);

      // Store authentication token (clear any cached profile/state from a prior session)
      clearInFlightRequests();
      sessionStorage.removeItem('patient_profile');
      localStorage.removeItem('care_local_booked_appointments');
      localStorage.removeItem('care_paid_invoices');
      localStorage.removeItem('care_patient_notifications');
      localStorage.removeItem('care_patient_read_reminders');
      sessionStorage.setItem('authToken', response.token);
      localStorage.setItem('token', response.token);

      sessionStorage.setItem(
        'authUser',
        JSON.stringify(userData)
      );

      localStorage.setItem(
        'role',
        response.roleName || response.user?.roleName || userRole
      );

      if (response.refreshToken) {
        sessionStorage.setItem(
          'refreshToken',
          response.refreshToken
        );
      }

      // Doctor-specific session
      if (String(userRole).toLowerCase() === 'doctor') {
        sessionStorage.setItem('doctorToken', response.token);
        sessionStorage.setItem(
          'doctorUser',
          JSON.stringify(userData)
        );
      }

      window.dispatchEvent(new Event('auth-change'));
      window.dispatchEvent(new Event('storage'));

      return response;

    } catch (err) {
      setError(
        err.message || 'An error occurred during login.'
      );
      throw err;

    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    clearInFlightRequests();

    try {
      sessionStorage.clear();
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('role');
      localStorage.removeItem('authUser');
      localStorage.removeItem('doctorUser');
      localStorage.removeItem('user');
      localStorage.removeItem('patient_profile');
      localStorage.removeItem('care_local_booked_appointments');
      localStorage.removeItem('care_paid_invoices');
      localStorage.removeItem('care_patient_notifications');
      localStorage.removeItem('care_patient_read_reminders');
    } catch {}

    window.dispatchEvent(new Event('auth-change'));
    window.dispatchEvent(new Event('storage'));

    if (typeof window !== 'undefined') {
      window.location.replace('/login');
    }
  };

  const isAuthenticated =
    typeof window !== 'undefined' &&
    Boolean(sessionStorage.getItem('authToken'));

  const clearError = () => setError(null);

  return {
    login,
    logout,
    isLoading,
    error,
    clearError,
    user,
    isAuthenticated,
  };
};
