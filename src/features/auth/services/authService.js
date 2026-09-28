// Import the global axios instance you just created
import axiosInstance from '../../../../src/axios/axios';

export const authService = {
  login: async (usernameOrEmail, password, role) => {
    
    // 1. SUPER ADMIN LOGIN
    if (role === 'super_admin') {
      try {
        // Axios automatically prefixes the baseURL configured in axios.js
        const response = await axiosInstance.post('/api/v1/auth/superadmin-login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        // Axios wraps the response body in the .data property
        const json = response.data;
        
        // Superadmin API returns HTTP 200; verify data.StatusCode
        if (json.data && json.data.StatusCode === 200) {
          return {
            user: { username: json.data.Username, email: json.data.Email, role },
            token: json.data.token,
            message: json.data.Message
          };
        } else {
          throw new Error(json.data?.Message || 'Superadmin login failed');
        }
      } catch (error) {
        // Handle 500 Internal Server Error gracefully
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        throw new Error(error.response?.data?.Message || error.message);
      }
    } 
    
    // 2. ADMIN / STAFF LOGIN
    else if (role === 'staff') { 
      try {
        const response = await axiosInstance.post('/api/admin/auth/login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        
        // Admin API uses standard HTTP success handling
        if (json.success) {
          return {
            user: { ...json.data.admin, role },
            token: json.data.accessToken,
            refreshToken: json.data.refreshToken,
            message: json.message
          };
        }
      } catch (error) {
        // Handle 500 Internal Server Error gracefully[cite: 5]
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        // Catch 401, 403, 404 HTTP status errors returned by the Admin API
        const serverMessage = error.response?.data?.message;
        throw new Error(serverMessage || 'Invalid username/email or password');
      }
    }

    // 3. FALLBACK FOR MOCK ROLES (Patient, Doctor, Pharmacist)
    else {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (usernameOrEmail && password) {
            resolve({ user: { email: usernameOrEmail, role }, token: 'mock-token' });
          } else {
            reject(new Error('Invalid credentials'));
          }
        }, 1000);
      });
    }
  }
};