
import axiosInstance from '../../../axios/axios';

export const authService = {
  login: async (usernameOrEmail, password, role) => {
    const cleanUsernameOrEmail = (usernameOrEmail || '').trim();

    // 1. SUPER ADMIN LOGIN
    if (role === 'super_admin') {
      try {
        const response = await axiosInstance.post(
          '/api/v1/auth/superadmin-login',
          {
            usernameOrEmail: cleanUsernameOrEmail,
            password,
          }
        );

        const json = response.data;

        if (
          json.data &&
          json.data.StatusCode === 200 &&
          json.data.token
        ) {
          let userId = json.data.UserId || json.data.id;

          if (!userId && json.data.token) {
            try {
              const payload = JSON.parse(
                atob(json.data.token.split('.')[1])
              );

              userId = payload.sub || payload.id || payload.userId;
            } catch {}
          }

          return {
            user: {
              username: json.data.Username,
              email: json.data.Email,
              role,
              roleName: json.data.RoleName || 'SuperAdmin',
              userId: userId ? String(userId) : null,
            },
            token: json.data.token,
            message: json.data.Message,
          };
        }

        throw new Error(
          json.data?.Message ||
          json.message ||
          'Superadmin login failed'
        );
      } catch (error) {
        if (error.response?.status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }

        const serverMessage =
          error.response?.data?.Message ||
          error.response?.data?.message ||
          error.response?.data?.errors?.[0]?.message ||
          error.message;

        throw new Error(serverMessage || 'Superadmin login failed');
      }
    }

    // 2. ADMIN LOGIN
    else if (role === 'admin') {
      try {
        let response;

        try {
          response = await axiosInstance.post(
            '/api/v1/auth/admin-login',
            {
              usernameOrEmail: cleanUsernameOrEmail,
              password,
            }
          );
        } catch (postErr) {
          if (postErr.response?.status === 404) {
            response = await axiosInstance.post('/auth/admin-login', {
              usernameOrEmail: cleanUsernameOrEmail,
              password,
            });
          } else {
            throw postErr;
          }
        }

        const json = response.data;

        const statusCode =
          json.data?.StatusCode ??
          json.StatusCode ??
          (json.success ? 200 : 401);

        const token = json.data?.token || json.token;

        if (statusCode === 200 && token) {
          let adminUserId = json.data?.UserId || json.data?.id;

          if (!adminUserId && token) {
            try {
              const payload = JSON.parse(
                atob(token.split('.')[1])
              );

              adminUserId =
                payload.sub || payload.id || payload.userId;
            } catch {}
          }

          return {
            user: {
              username:
                json.data?.Username ||
                json.Username ||
                cleanUsernameOrEmail,
              email: json.data?.Email || json.Email,
              roleName:
                json.data?.RoleName ||
                json.RoleName ||
                'Admin',
              role,
              userId: adminUserId ? String(adminUserId) : null,
            },
            token,
            message: json.data?.Message || json.message,
          };
        }

        throw new Error(
          json.data?.Message ||
          json.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        if (error.response?.status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }

        const serverMessage =
          error.response?.data?.Message ||
          error.response?.data?.message ||
          error.message;

        throw new Error(
          serverMessage || 'Invalid username/email or password'
        );
      }
    }

    // 3. STAFF LOGIN
    else if (role === 'staff') {
      try {
        const response = await axiosInstance.post(
          '/api/v1/auth/staff-login',
          {
            usernameOrEmail: cleanUsernameOrEmail,
            password,
          }
        );

        const json = response.data;

        if (
          json.success &&
          json.data &&
          json.data.accessToken
        ) {
          return {
            user: {
              ...json.data.staff,
              role,
            },
            token: json.data.accessToken,
            refreshToken: json.data.refreshToken,
            message: json.message,
          };
        }

        throw new Error(
          json.data?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        if (error.response?.status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }

        const serverMessage =
          error.response?.data?.message ||
          error.response?.data?.Message ||
          error.message;

        throw new Error(
          serverMessage || 'Invalid username/email or password'
        );
      }
    }

    // 4. PHARMACIST LOGIN
    // POST /api/v1/pharmacist-auth/login
    // Expected response: { success, message, data: { token, user } }
    else if (role === 'pharmacist') {
      try {
        const response = await axiosInstance.post(
          '/api/v1/pharmacist-auth/login',
          {
            usernameOrEmail: cleanUsernameOrEmail,
            password,
          }
        );

        const json = response.data;

        const token =
          json.data?.token ||
          json.data?.accessToken;

        const rawUser =
          json.data?.user ||
          json.data?.pharmacist ||
          json.data;

        if (
          (json.success || rawUser?.StatusCode === 200) &&
          token
        ) {
          return {
            user: {
              ...rawUser,
              role,
            },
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
            "Can't reach the server. Check your network connection and try again."
          );
        }

        // Invalid credentials
        if (status === 401) {
          throw new Error(
            serverMessage ||
            'Wrong username/email or password.'
          );
        }

        // Inactive account
        if (status === 403) {
          throw new Error(
            serverMessage ||
            'Your pharmacist account is inactive. Please contact the SuperAdmin.'
          );
        }

        // Locked account
        if (status === 423) {
          throw new Error(
            serverMessage ||
            'Your account is locked. Please contact the SuperAdmin.'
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
            'Please check your username and password.'
          );
        }

        // Server errors
        if (status >= 500) {
          throw new Error(
            'Something went wrong. Please try again.'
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
    else if (role === 'doctor') {
      try {
        const response = await axiosInstance.post(
          '/api/v1/doctor-auth/login',
          {
            usernameOrEmail: cleanUsernameOrEmail,
            password,
          }
        );

        const json = response.data;

        const token =
          json.data?.token ||
          json.data?.accessToken;

        const rawUser =
          json.data?.user ||
          json.data?.doctor ||
          json.data;

        if (
          (json.success || rawUser?.StatusCode === 200) &&
          token
        ) {
          return {
            user: {
              ...rawUser,
              role,
            },
            token,
            refreshToken: json.data?.refreshToken,
            message: rawUser?.Message || json.message,
          };
        }

        throw new Error(
          rawUser?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        if (error.response?.status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }

        const serverMessage =
          error.response?.data?.Message ||
          error.response?.data?.message ||
          error.message;

        throw new Error(
          serverMessage || 'Invalid username/email or password'
        );
      }
    }

    // 6. PATIENT LOGIN
    else if (role === 'patient') {
      try {
        const response = await axiosInstance.post(
          '/api/v1/patient-auth/login',
          {
            usernameOrEmail: cleanUsernameOrEmail,
            password,
          }
        );

        const json = response.data;

        const token =
          json.data?.token ||
          json.data?.accessToken;

        const rawUser =
          json.data?.user ||
          json.data?.patient ||
          json.data;

        if (
          (json.success || rawUser?.StatusCode === 200) &&
          token
        ) {
          return {
            user: {
              ...rawUser,
              role,
            },
            token,
            refreshToken: json.data?.refreshToken,
            message: rawUser?.Message || json.message,
          };
        }

        throw new Error(
          rawUser?.Message ||
          json.message ||
          'Invalid username/email or password'
        );
      } catch (error) {
        if (error.response?.status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }

        const serverMessage =
          error.response?.data?.Message ||
          error.response?.data?.message ||
          error.message;

        throw new Error(
          serverMessage || 'Invalid username/email or password'
        );
      }
    }

    // 7. FALLBACK FOR UNKNOWN ROLES
    else {
      throw new Error('Invalid role selected');
    }
  },
};
