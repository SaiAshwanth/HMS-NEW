import React, { useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

/**
 * Route guard component that verifies active session authentication and role authorization.
 * Prevents unauthorized access and ensures users cannot access another role's
 * portal simply by changing the URL.
 */
export const ProtectedRoute = ({ children, allowedRole, allowedRoles }) => {
  const location = useLocation();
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

  useEffect(() => {
    const verifyAuth = () => {
      const activeToken = sessionStorage.getItem('authToken');
      if (!activeToken) {
        navigate('/login', { replace: true });
        return;
      }

      if (allowedRole || allowedRoles) {
        try {
          const rawUser = sessionStorage.getItem('authUser');
          const currentUser = rawUser ? JSON.parse(rawUser) : null;
          const userRole = currentUser?.role;
          const expectedRoles = allowedRoles || (allowedRole ? [allowedRole] : []);
          
          const isRoleMatch = expectedRoles.some(
            (r) =>
              r === userRole ||
              (r === 'super_admin' && userRole === 'superadmin') ||
              (r === 'superadmin' && userRole === 'super_admin')
          );

          if (!isRoleMatch) {
            const targetPortal =
              userRole === 'superadmin' || userRole === 'super_admin'
                ? '/portal/super_admin'
                : userRole
                ? `/portal/${userRole}`
                : '/login';
            navigate(targetPortal, { replace: true });
          }
        } catch {
          navigate('/login', { replace: true });
        }
      }
    };

    // Protect against browser back button / bfcache (Back-Forward Cache) restoration
    const handlePageShow = (event) => {
      if (event.persisted || !sessionStorage.getItem('authToken')) {
        verifyAuth();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('popstate', verifyAuth);
    window.addEventListener('storage', verifyAuth);
    window.addEventListener('auth-change', verifyAuth);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('popstate', verifyAuth);
      window.removeEventListener('storage', verifyAuth);
      window.removeEventListener('auth-change', verifyAuth);
    };
  }, [navigate, allowedRole, allowedRoles]);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRole || allowedRoles) {
    const expectedRoles = allowedRoles || (allowedRole ? [allowedRole] : []);
    const userRole = user?.role;
    const isRoleMatch = expectedRoles.some(
      (r) =>
        r === userRole ||
        (r === 'super_admin' && userRole === 'superadmin') ||
        (r === 'superadmin' && userRole === 'super_admin')
    );

    if (!isRoleMatch) {
      const targetPortal =
        userRole === 'superadmin' || userRole === 'super_admin'
          ? '/portal/super_admin'
          : userRole
          ? `/portal/${userRole}`
          : '/login';
      return <Navigate to={targetPortal} replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
