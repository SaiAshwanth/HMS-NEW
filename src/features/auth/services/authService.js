
// import axiosInstance from '../../../../src/axios/axios';

// export const authService = {
//   login: async (usernameOrEmail, password, role) => {
    
//     // 1. SUPER ADMIN LOGIN
//     if (role === 'super_admin') {
//       try {
//         const response = await axiosInstance.post('/api/v1/auth/superadmin-login', {
//           usernameOrEmail: usernameOrEmail.trim(),
//           password
//         });
        
//         const json = response.data;
        
//         if (json.data && json.data.StatusCode === 200 && json.data.token) {
//           return {
//             user: { username: json.data.Username, email: json.data.Email, role },
//             token: json.data.token,
//             message: json.data.Message
//           };
//         } else {
//           throw new Error(json.data?.Message || 'Superadmin login failed');
//         }
//       } catch (error) {
//         if (error.response?.status === 500) {
//            throw new Error('Something went wrong. Please try again.');
//         }
//         throw new Error(error.response?.data?.Message || error.message);
//       }
//     } 
    
//     // 2. ADMIN LOGIN
//     else if (role === 'admin') { 
//       try {
//         const response = await axiosInstance.post('/api/v1/auth/admin-login', {
//           usernameOrEmail: usernameOrEmail.trim(),
//           password
//         });
        
//         const json = response.data;
        
//         if (json.data && json.data.StatusCode === 200 && json.data.token) {
//           return {
//             user: { username: json.data.Username, email: json.data.Email, role },
//             token: json.data.token,
//             message: json.data.Message || json.message
//           };
//         } else {
//           throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
//         }
//       } catch (error) {
//         if (error.response?.status === 500) {
//            throw new Error('Something went wrong. Please try again.');
//         }
//         const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.message;
//         throw new Error(serverMessage || 'Invalid username/email or password');
//       }
//     }

//     // 3. STAFF LOGIN
//     else if (role === 'staff') {
//       try {
//         const response = await axiosInstance.post('/api/v1/auth/staff-login', {
//           usernameOrEmail: usernameOrEmail.trim(),
//           password
//         });
        
//         const json = response.data;
        
//         if (json.success && json.data && json.data.accessToken) {
//           return {
//             user: { ...json.data.staff, role }, 
//             token: json.data.accessToken,
//             refreshToken: json.data.refreshToken,
//             message: json.message
//           };
//         } else {
//            throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
//         }
//       } catch (error) {
//         if (error.response?.status === 500) {
//            throw new Error('Something went wrong. Please try again.');
//         }
//         const serverMessage = error.response?.data?.message || error.message;
//         throw new Error(serverMessage || 'Invalid username/email or password');
//       }
//     }

//     // 4. PHARMACIST LOGIN (New API Integration)
//     else if (role === 'pharmacist') {
//       try {
//         const response = await axiosInstance.post('/api/v1/pharmacist-auth/login', {
//           usernameOrEmail: usernameOrEmail.trim(),
//           password
//         });
        
//         const json = response.data;
//         // Flexible check to handle both API response patterns (token vs accessToken)
//         const token = json.data?.token || json.data?.accessToken;
        
//         if ((json.success || json.data?.StatusCode === 200) && token) {
//           return {
//             user: { ...(json.data?.pharmacist || json.data), role }, 
//             token: token,
//             refreshToken: json.data?.refreshToken,
//             message: json.data?.Message || json.message
//           };
//         } else {
//            throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
//         }
//       } catch (error) {
//         if (error.response?.status === 500) {
//            throw new Error('Something went wrong. Please try again.');
//         }
//         const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.message;
//         throw new Error(serverMessage || 'Invalid username/email or password');
//       }
//     }

//     // 5. DOCTOR LOGIN (New API Integration)
//     else if (role === 'doctor') {
//       try {
//         const response = await axiosInstance.post('/api/v1/doctor-auth/login', {
//           usernameOrEmail: usernameOrEmail.trim(),
//           password
//         });
        
//         const json = response.data;
//         // Flexible check to handle both API response patterns
//         const token = json.data?.token || json.data?.accessToken;
        
//         if ((json.success || json.data?.StatusCode === 200) && token) {
//           return {
//             user: { ...(json.data?.doctor || json.data), role }, 
//             token: token,
//             refreshToken: json.data?.refreshToken,
//             message: json.data?.Message || json.message
//           };
//         } else {
//            throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
//         }
//       } catch (error) {
//         if (error.response?.status === 500) {
//            throw new Error('Something went wrong. Please try again.');
//         }
//         const serverMessage = error.response?.data?.Message || error.response?.data?.message || error.message;
//         throw new Error(serverMessage || 'Invalid username/email or password');
//       }
//     }

//     // 6. FALLBACK FOR PATIENT (Mock Role)
//     else {
//       return new Promise((resolve, reject) => {
//         setTimeout(() => {
//           if (usernameOrEmail && password) {
//             resolve({ user: { email: usernameOrEmail, role }, token: 'mock-token' });
//           } else {
//             reject(new Error('Invalid credentials'));
//           }
//         }, 1000);
//       });
//     }
//   }
// };



import axiosInstance from '../../../../src/axios/axios';

export const authService = {
  login: async (usernameOrEmail, password, role) => {
    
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
          throw new Error(json.data?.Message || 'Superadmin login failed');
        }
      } catch (error) {
        if (error.response?.status === 500) {
           throw new Error('Something went wrong. Please try again.');
        }
        throw new Error(error.response?.data?.Message || error.message);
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
    else if (role === 'pharmacist') {
      try {
        const response = await axiosInstance.post('/api/v1/pharmacist-auth/login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        const token = json.data?.token || json.data?.accessToken;
        
        if ((json.success || json.data?.StatusCode === 200) && token) {
          return {
            user: { ...(json.data?.pharmacist || json.data), role }, 
            token: token,
            refreshToken: json.data?.refreshToken,
            message: json.data?.Message || json.message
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

    // 5. DOCTOR LOGIN
    else if (role === 'doctor') {
      try {
        const response = await axiosInstance.post('/doctor-auth/login', {
          usernameOrEmail: usernameOrEmail.trim(),
          password
        });
        
        const json = response.data;
        const token = json.data?.token || json.data?.accessToken;
        
        if ((json.success || json.data?.StatusCode === 200 || response.status === 200) && token) {
          sessionStorage.setItem('doctorToken', token);
          sessionStorage.setItem('authToken', token);
          const userData = json.data?.user || json.data?.doctor || json.data || {};
          sessionStorage.setItem('doctorUser', JSON.stringify(userData));
          return {
            user: { ...userData, role }, 
            token: token,
            refreshToken: json.data?.refreshToken,
            message: json.data?.Message || json.message || 'Login successful'
          };
        } else {
           throw new Error(json.data?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        if (error.response?.status === 401) {
          throw new Error('Invalid username/email or password.');
        }
        if (error.response?.status === 403) {
          throw new Error('Doctor account is inactive. Please contact hospital administration.');
        }
        if (error.response?.status === 423) {
          throw new Error('Doctor account is locked. Please contact IT support.');
        }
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
        
        if ((json.success || json.data?.StatusCode === 200) && token) {
          return {
            user: { ...(json.data?.patient || json.data), role }, 
            token: token,
            refreshToken: json.data?.refreshToken,
            message: json.data?.Message || json.message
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

    // 7. FALLBACK FOR UNKNOWN ROLES
    else {
      throw new Error('Invalid role selected');
    }
  }
};