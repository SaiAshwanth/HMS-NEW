import axiosInstance from '../../../axios/axios';

/**
 * Standardizes error message extraction across all auth endpoints and roles.
 */
const extractErrorMessage = (error, defaultFallback = 'Invalid username/email or password') => {
  if (!error.response) {
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      return 'Unable to connect to the authentication server. Please ensure the backend is running and reachable.';
    }
    return error.message || defaultFallback;
  }

  const data = error.response.data;
  const status = error.response.status;

  if (status === 403) {
    return data?.message || data?.Message || 'Your account is inactive or access is forbidden. Please contact support.';
  }

  if (status === 423) {
    return data?.message || data?.Message || 'Your account is locked. Please contact support.';
  }

  // Check structured error responses
  if (data) {
    if (typeof data === 'string' && data.trim()) return data;
    if (data.message) return data.message;
    if (data.Message) return data.Message;
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map(e => (typeof e === 'string' ? e : e.message || e.msg)).filter(Boolean).join(', ') || defaultFallback;
    }
    if (data.error) return typeof data.error === 'string' ? data.error : (data.error.message || defaultFallback);
    if (data.detail) return data.detail;
  }

  if (status === 401 || status === 400 || status === 404) {
    return data?.message || data?.Message || 'Invalid username/email or password. Please verify your credentials or register a new account.';
  }

  if (status >= 500) {
    return 'Authentication server encountered an error. Please verify the account exists or try again.';
  }

  return defaultFallback;
};

export const authService = {
  login: async (usernameOrEmail, password, role) => {
    const cleanUsernameOrEmail = (usernameOrEmail || '').trim();

    // 1. SUPER ADMIN LOGIN
    if (role === 'super_admin') {
      try {
        const response = await axiosInstance.post('/api/v1/auth/superadmin-login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password,
        });

        const json = response.data;
        const statusCode = json.data?.StatusCode ?? json.data?.statusCode ?? json.statusCode;
        const token = json.data?.token || json.data?.accessToken || json.token;

        // Check data.StatusCode (200 = success, 401 = wrong password, 403 = inactive / not a Super Admin, 404 = account not found, 423 = locked)
        if (statusCode === 200 && token) {
          let userId = json.data.UserId || json.data.id;

          if (!userId && token) {
            try {
              const payload = JSON.parse(atob(token.split('.')[1]));
              userId = payload.sub || payload.id || payload.userId;
            } catch {}
          }

          return {
            user: {
              username: json.data.Username || cleanUsernameOrEmail,
              email: json.data.Email,
              role,
              roleName: json.data.RoleName || 'SuperAdmin',
              userId: userId ? String(userId) : null,
            },
            token,
            message: json.data.Message || json.message || 'Login successful',
          };
        }

        // Handle specific status codes when HTTP response is 200
        let errorMessage = json.data?.Message || json.message;
        if (statusCode === 401) {
          errorMessage = errorMessage || 'Incorrect password';
        } else if (statusCode === 403) {
          errorMessage = errorMessage || 'Inactive account or not a Super Admin';
        } else if (statusCode === 404) {
          errorMessage = errorMessage || 'Account not found';
        } else if (statusCode === 423) {
          errorMessage = errorMessage || 'Locked account';
        }

        throw new Error(
          errorMessage ||
          'Superadmin login failed'
        );
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Superadmin login failed'));
      }
    }

    // 2. ADMIN LOGIN
    else if (role === 'admin') {
      try {
        let response;
        const body = { usernameOrEmail: cleanUsernameOrEmail, password };

        // New route (Admin GET APIs guide, 4 Nov 2026); older servers only have /auth/admin-login
        try {
          response = await axiosInstance.post('/admin-auth/login', body, { skipAuth: true });
        } catch (postErr) {
          if (postErr.response?.status === 404) {
            response = await axiosInstance.post('/auth/admin-login', body, { skipAuth: true });
          } else {
            throw postErr;
          }
        }

        const json = response.data;
        // New route nests the account under data.user; the old one puts it on data
        const account = json.data?.user || json.data || {};

        const statusCode =
          json.data?.StatusCode ??
          json.StatusCode ??
          (json.success ? 200 : 401);
        const token = json.data?.token || json.data?.accessToken || json.token;

        // const token = json.data?.token || json.token;

        if (statusCode === 200 && token) {
          let adminUserId = account.UserId || account.id;

          if (!adminUserId && token) {
            try {
              const payload = JSON.parse(atob(token.split('.')[1]));
              adminUserId = payload.sub || payload.id || payload.userId;
            } catch {}
          }

          return {
            user: {
              username:
                account.Username ||
                json.Username ||
                cleanUsernameOrEmail,
              email: account.Email || json.Email,
              roleName:
                account.RoleName ||
                json.RoleName ||
                'Admin',
              role,
              userId: adminUserId ? String(adminUserId) : null,
            },
            token,
            message: account.Message || json.message,
          };
        }

        throw new Error(
          account.Message ||
          json.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Invalid username/email or password'));
      }
    }

    // 3. STAFF LOGIN
    else if (role === 'staff') {
      try {
        const response = await axiosInstance.post('/api/v1/auth/staff-login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password,
        });

        const json = response.data;
        const token = json.data?.accessToken || json.data?.token || json.accessToken || json.token;

        if (token) {
          return {
            user: { ...(json.data?.staff || json.data?.user || json.data || {}), role },
            token,
            refreshToken: json.data?.refreshToken || json.refreshToken,
            message: json.message || json.data?.Message,
          };
        }

        throw new Error(
          json.data?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Invalid username/email or password'));
      }
    }

    // 4. PHARMACIST LOGIN
    else if (role === 'pharmacist') {
      try {
        const response = await axiosInstance.post('/api/v1/pharmacist-auth/login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password,
        });

        const json = response.data;
        const token = json.data?.token || json.data?.accessToken || json.token || json.accessToken;
        const rawUser = json.data?.user || json.data?.pharmacist || json.data;

        if (token) {
          return {
            user: { ...(rawUser || {}), role },
            token,
            refreshToken: json.data?.refreshToken,
            message:
              rawUser?.Message ||
              json.message ||
              'Signed in successfully.',
          };
        }

        throw new Error(
          rawUser?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        const status = error.response?.status;
        const body = error.response?.data;

        const serverMessage =
          body?.message ||
          body?.Message;

        // Network / server connection failure
        if (!error.response && error.request) {
          throw new Error(
            "Can't reach the backend server at 10.10.10.142:5000. Check your network connection and try again."
          );
        }

        // Invalid credentials
        if (status === 401) {
          throw new Error(
            serverMessage ||
            'Invalid username/email or password (HTTP 401).'
          );
        }

        // Inactive account
        if (status === 403) {
          throw new Error(
            serverMessage ||
            'Your pharmacist account is inactive or lacks access (HTTP 403). Please contact the Super Admin.'
          );
        }

        // Locked account
        if (status === 423) {
          throw new Error(
            serverMessage ||
            'Your pharmacist account is locked (HTTP 423). Please contact the Super Admin.'
          );
        }

        // Validation errors
        if (status === 422) {
          const validationMessage = Array.isArray(body?.errors)
            ? body.errors
                .map((e) => e.message)
                .filter(Boolean)
                .join(' ')
            : '';

          throw new Error(
            validationMessage ||
            serverMessage ||
            'Validation failed (HTTP 422). Please check your username and password.'
          );
        }

        // Server errors
        if (status >= 500) {
          throw new Error(
            'Internal server error (HTTP 500). Please try again later.'
          );
        }

        throw new Error(
          serverMessage ||
          error.message ||
          'Pharmacist login failed.'
        );
      }
    }

    // 5. DOCTOR LOGIN
    // POST /doctor-auth/login (Auth: none)
    // Expected response: { success, message, data: { token, user } }
    else if (role === 'doctor') {
      try {
        const response = await axiosInstance.post(
          '/doctor-auth/login',
          {
            usernameOrEmail: cleanUsernameOrEmail,
            password,
          },
          { skipAuth: true }
        );

        const json = response.data;

        const token =
          json.data?.token ||
          json.data?.accessToken ||
          json.token;

        const rawUser =
          json.data?.user ||
          json.data?.doctor ||
          json.data;

        if (
          (json.success || rawUser?.StatusCode === 200 || response.status === 200) &&
          token
        ) {
          const doctorId = rawUser?.DoctorId ?? rawUser?.doctorId ?? null;
          const userId = rawUser?.UserId ?? rawUser?.userId ?? rawUser?.id ?? null;

          const doctorUser = {
            ...rawUser,
            role,
            roleName: rawUser?.RoleName || 'Doctor',
            doctorId: doctorId ? String(doctorId) : null,
            DoctorId: doctorId ? String(doctorId) : null,
            userId: userId ? String(userId) : null,
            UserId: userId ? String(userId) : null,
          };

          sessionStorage.setItem('doctorToken', token);
          sessionStorage.setItem('authToken', token);
          sessionStorage.setItem('doctorUser', JSON.stringify(doctorUser));

          return {
            user: doctorUser,
            token,
            refreshToken: json.data?.refreshToken,
            message: rawUser?.Message || json.message || 'Signed in successfully.',
          };
        }

        throw new Error(
          rawUser?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        const status = error.response?.status;
        const body = error.response?.data;

        const serverMessage =
          body?.message ||
          body?.Message;

        // Network / server connection failure
        if (!error.response && error.request) {
          throw new Error(
            "Can't reach the backend server. Check your network connection and try again."
          );
        }

        // Invalid credentials
        if (status === 401) {
          throw new Error(
            serverMessage ||
            'Invalid username/email or password (HTTP 401).'
          );
        }

        // Inactive account
        if (status === 403) {
          throw new Error(
            serverMessage ||
            'Your doctor account is inactive or lacks access (HTTP 403). Please contact the Super Admin.'
          );
        }

        // Locked account
        if (status === 423) {
          throw new Error(
            serverMessage ||
            'Your doctor account is locked (HTTP 423). Please contact the Super Admin.'
          );
        }

        // Validation errors
        if (status === 422) {
          const validationMessage = Array.isArray(body?.errors)
            ? body.errors
                .map((e) => e.message)
                .filter(Boolean)
                .join(' ')
            : '';

          throw new Error(
            validationMessage ||
            serverMessage ||
            'Validation failed (HTTP 422). Please check your username and password.'
          );
        }

        // Server errors
        if (status >= 500) {
          throw new Error(
            'Internal server error (HTTP 500). Please try again later.'
          );
        }

        throw new Error(
          serverMessage ||
          error.message ||
          'Doctor login failed.'
        );
      }
    }

    // 5. DOCTOR LOGIN
    // POST /doctor-auth/login (Auth: none)
    // Expected response: { success, message, data: { token, user } }
    else if (role === 'doctor') {
      try {
        const response = await axiosInstance.post('/api/v1/doctor-auth/login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password,
        });

        const json = response.data;
        const token = json.data?.token || json.data?.accessToken || json.token || json.accessToken;
        const rawUser = json.data?.user || json.data?.doctor || json.data;

        if (token) {
          return {
            user: { ...(rawUser || {}), role },
            token,
            refreshToken: json.data?.refreshToken || json.refreshToken,
            message: rawUser?.Message || json.message,
          };
        }

        throw new Error(
          rawUser?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Invalid username/email or password'));
      }
    }

    // 6. PATIENT LOGIN
    else if (role === 'patient') {
      try {
        const response = await axiosInstance.post('/api/v1/patient-auth/login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password,
        }, { skipAuth: true });

        const json = response.data;
        const token = json.data?.token || json.data?.accessToken || json.token || json.accessToken;
        const rawUser =
          json.data?.user ||
          json.data?.patient ||
          (json.data && !json.data.token ? json.data : null) ||
          json.user ||
          { username: cleanUsernameOrEmail };

        if (token) {
          return {
            user: { ...rawUser, role },
            token,
            refreshToken: json.data?.refreshToken || json.refreshToken,
            message: rawUser?.Message || json.message || 'Login successful',
          };
        }

        throw new Error(
          rawUser?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Invalid username/email or password'));
      }
    }

    // 7. FALLBACK FOR UNKNOWN ROLES
    else {
      throw new Error('Invalid role selected');
    }
  },
};

export default authService;
