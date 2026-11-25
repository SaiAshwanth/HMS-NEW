import React, { useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

/**
 * Route guard component that verifies active session authentication and role authorization.
 * Prevents unauthorized access and locks the browser back button so authenticated users
 * cannot leave their portal via browser navigation (they must use the portal's Logout button).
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
    // Capture the current portal URL
    const portalUrl = window.location.href;

    // Trap backward navigation by pushing an identical history state entry upon portal load/route change
    try {
      window.history.pushState(null, '', portalUrl);
    } catch {}

    const verifyAuth = () => {
      const activeToken = sessionStorage.getItem('authToken');
      if (!activeToken) {
        window.location.replace('/login');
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
          window.location.replace('/login');
        }
      }
    };

    // Lock back button: When user clicks Back in the browser while logged into any portal,
    // re-push the portal URL to lock navigation so they cannot exit the portal via browser back.
    const handlePopState = () => {
      const activeToken = sessionStorage.getItem('authToken');
      if (activeToken) {
        try {
          window.history.pushState(null, '', portalUrl);
        } catch {}
        verifyAuth();
      } else {
        window.location.replace('/login');
      }
    };

    // Protect against browser back button / bfcache (Back-Forward Cache) restoration
    const handlePageShow = (event) => {
      const activeToken = sessionStorage.getItem('authToken');
      if (event.persisted || !activeToken) {
        if (!activeToken) {
          window.location.replace('/login');
        } else {
          verifyAuth();
        }
      } else {
        try {
          window.history.pushState(null, '', portalUrl);
        } catch {}
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('storage', verifyAuth);
    window.addEventListener('auth-change', verifyAuth);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('storage', verifyAuth);
      window.removeEventListener('auth-change', verifyAuth);
    };
  }, [navigate, allowedRole, allowedRoles, location.pathname, location.search]);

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
