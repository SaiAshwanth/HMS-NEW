
import { useCallback } from 'react';
import { useReduxField } from '../../../redux/moduleState.js';
import '../../../redux/authSession.js';
import { authService } from '../services/authService';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useReduxField('auth', 'isLoading');
  const [error, setError] = useReduxField('auth', 'error');
  const [user, setUser] = useReduxField('auth', 'user');
  const [isAuthenticated] = useReduxField('auth', 'isAuthenticated');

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

      // Store authentication token (clear any cached profile from a prior session)
      sessionStorage.removeItem('patient_profile');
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

  const logout = useCallback(() => {
    setUser(null);

    try {
      sessionStorage.clear();
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('role');
      localStorage.removeItem('authUser');
      localStorage.removeItem('doctorUser');
      localStorage.removeItem('user');
      localStorage.removeItem('patient_profile');
    } catch {}

    window.dispatchEvent(new Event('auth-change'));
    window.dispatchEvent(new Event('storage'));

    if (typeof window !== 'undefined') {
      window.location.replace('/login');
    }
  }, [setUser]);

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
