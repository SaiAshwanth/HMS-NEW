import React from 'react';
import { Navigate } from 'react-router-dom';

export const ProtectedRoute = ({ children, allowedRole }) => {
  const token = sessionStorage.getItem('authToken');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole) {
    try {
      const user = JSON.parse(sessionStorage.getItem('authUser') || '{}');
      if (user?.role && user.role !== allowedRole) {
        return <Navigate to={`/portal/${user.role}`} replace />;
      }
    } catch {
      // In case authUser is not valid JSON, allow fallback
    }
  }

  return children;
};

export default ProtectedRoute;
