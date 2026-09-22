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
      // In a real app, you would save the token to localStorage/context here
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
  };

  return { login, logout, isLoading, error, user };
};