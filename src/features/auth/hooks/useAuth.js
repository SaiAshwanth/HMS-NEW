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
      const userData = response.user ? { role, ...response.user } : { role };
      setUser(userData);
      
      // Store the token so the axios interceptor can attach it to future requests
      sessionStorage.setItem('authToken', response.token);
      if (response.refreshToken) {
        sessionStorage.setItem('refreshToken', response.refreshToken);
      }
      sessionStorage.setItem('authUser', JSON.stringify(userData));

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth-change'));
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

  return { login, logout, isLoading, error, user, isAuthenticated };
};