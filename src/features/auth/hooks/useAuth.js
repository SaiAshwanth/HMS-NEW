import { useState } from 'react';
import { authService } from '../services/authService';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  const login = async (email, password, role) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authService.login(email, password, role);
      setUser(response.user);
      sessionStorage.setItem('authToken', response.token);
      console.log(response.message);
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
  };

  return { login, logout, isLoading, error, user };
};