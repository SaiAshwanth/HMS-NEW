import { useState, useEffect } from 'react';
import { authService } from '../services/authService';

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

  const login = async (email, password, role) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authService.login(email, password, role);
      const userRole = response.user?.role || response.role || role;
      const userData = response.user ? { ...response.user, role: userRole } : { role: userRole };
      setUser(userData);

      // Store the token so the axios interceptor can attach it to future requests
      sessionStorage.setItem('authToken', response.token);
      localStorage.setItem('token', response.token);
      localStorage.setItem('role', response.user?.roleName || response.roleName || userRole);

      if (response.refreshToken) {
        sessionStorage.setItem('refreshToken', response.refreshToken);
      }
      sessionStorage.setItem('authUser', JSON.stringify(userData));

      if (userRole === 'doctor' || response.user?.roleName?.toLowerCase() === 'doctor') {
        sessionStorage.setItem('doctorToken', response.token);
        sessionStorage.setItem('doctorUser', JSON.stringify(userData));
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth-change'));
        window.dispatchEvent(new Event('storage'));
      }

      return response;
    } catch (err) {
      setError(err.message || 'An error occurred during login');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('authUser');
    sessionStorage.clear();

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
      window.dispatchEvent(new Event('storage'));
    }
  };

  const isAuthenticated = typeof window !== 'undefined' && Boolean(sessionStorage.getItem('authToken'));

  const clearError = () => setError(null);

  return { login, logout, isLoading, error, clearError, user, isAuthenticated };
};