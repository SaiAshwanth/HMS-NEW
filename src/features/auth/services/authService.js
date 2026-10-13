import axiosInstance from '../../../axios/axios';

export const authService = {
  login: async (usernameOrEmail, password, role) => {
    const cleanUsernameOrEmail = (usernameOrEmail || '').trim();

    // 1. SUPER ADMIN LOGIN
    if (role === 'super_admin') {
      try {
        const response = await axiosInstance.post('/api/v1/auth/superadmin-login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        
        if (json.data && json.data.StatusCode === 200 && json.data.token) {
          return {
            user: { username: json.data.Username, email: json.data.Email, role },
            token: json.data.token,
            message: json.data.Message
          };
        } else {
          throw new Error(json.data?.Message || json.message || 'Superadmin login failed');
        }
      } catch (error) {
        if (error.response?.status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }
        const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.response?.data?.errors?.[0]?.message || error.message;
        throw new Error(serverMessage || 'Superadmin login failed');
      }
    } 
    
    // 2. ADMIN LOGIN
    else if (role === 'admin') { 
      try {
        const response = await axiosInstance.post('/api/v1/auth/admin-login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        
        if (json.data && json.data.StatusCode === 200 && json.data.token) {
          return {
            user: { username: json.data.Username, email: json.data.Email, role },
            token: json.data.token,
            message: json.data.Message || json.message
          };
        } else {
          throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.message;
        throw new Error(serverMessage || 'Invalid username/email or password');
      }
    }

    // 3. STAFF LOGIN
    else if (role === 'staff') {
      try {
        const response = await axiosInstance.post('/api/v1/auth/staff-login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        
        if (json.success && json.data && json.data.accessToken) {
          return {
            user: { ...json.data.staff, role }, 
            token: json.data.accessToken,
            refreshToken: json.data.refreshToken,
            message: json.message
          };
        } else {
           throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        const serverMessage = error.response?.data?.message || error.message;
        throw new Error(serverMessage || 'Invalid username/email or password');
      }
    }

    // 4. PHARMACIST LOGIN
    // Backend: POST /api/v1/pharmacist-auth/login
    // → { success, message, data: { token, user } }. 401 wrong credentials, 403 inactive, 423 locked, 422 validation.
    else if (role === 'pharmacist') {
      try {
        // Exactly the endpoint in the backend's Pharmacist API document (no guessed fallbacks).
        const response = await axiosInstance.post('/api/v1/pharmacist-auth/login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password
        });

        const json = response.data;
        const token = json.data?.token || json.data?.accessToken;
        const rawUser = json.data?.user || json.data?.pharmacist || json.data;

        if ((json.success || rawUser?.StatusCode === 200) && token) {
          return {
            user: { ...rawUser, role },
            token: token,
            refreshToken: json.data?.refreshToken,
            message: rawUser?.Message || json.message
          };
        } else {
           throw new Error(rawUser?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        const status = error.response?.status;
        const body = error.response?.data;
        const serverMessage = body?.message || body?.Message;
        if (!error.response && error.request) throw new Error("Can't reach the server. Check your network connection and try again.");
        if (status === 401) throw new Error(serverMessage || 'Wrong username/email or password.');
        if (status === 403) throw new Error(serverMessage || 'Your pharmacist account is inactive. Please contact the SuperAdmin.');
        if (status === 423) throw new Error(serverMessage || 'Your account is locked. Please contact the SuperAdmin.');
        if (status === 422) throw new Error(body?.errors?.map((e) => e.message).join(' ') || serverMessage || 'Please check your username and password.');
        if (status >= 500) throw new Error('Something went wrong. Please try again.');
        throw new Error(serverMessage || error.message || 'Invalid username/email or password');
      }
    }

    // 5. DOCTOR LOGIN
    else if (role === 'doctor') {
      try {
        const response = await axiosInstance.post('/api/v1/doctor-auth/login', {
          usernameOrEmail: cleanUsernameOrEmail,
          password
        });
        
        const json = response.data;
        const token = json.data?.token || json.data?.accessToken;
        const rawUser = json.data?.user || json.data?.doctor || json.data;

        if ((json.success || rawUser?.StatusCode === 200) && token) {
          return {
            user: { ...rawUser, role },
            token: token,
            refreshToken: json.data?.refreshToken,
            message: rawUser?.Message || json.message
          };
        } else {
           throw new Error(rawUser?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.message;
        throw new Error(serverMessage || 'Invalid username/email or password');
      }
    }

    // 6. PATIENT LOGIN (New API Integration)
    else if (role === 'patient') {
      try {
        const response = await axiosInstance.post('/api/v1/patient-auth/login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        const token = json.data?.token || json.data?.accessToken;
        const rawUser = json.data?.user || json.data?.patient || json.data;

        if ((json.success || rawUser?.StatusCode === 200) && token) {
          return {
            user: { ...rawUser, role },
            token: token,
            refreshToken: json.data?.refreshToken,
            message: rawUser?.Message || json.message
          };
        } else {
           throw new Error(rawUser?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.message;
        throw new Error(serverMessage || 'Invalid username/email or password');
      }
    }

    // 7. FALLBACK FOR UNKNOWN ROLES
    else {
      throw new Error('Invalid role selected');
    }
  }
};