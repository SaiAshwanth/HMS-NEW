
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
          let userId = json.data.UserId || json.data.id;
          if (!userId && json.data.token) {
            try {
              const payload = JSON.parse(atob(json.data.token.split('.')[1]));
              userId = payload.sub || payload.id || payload.userId;
            } catch {}
          }
          return {
            user: {
              username: json.data.Username,
              email: json.data.Email,
              role,
              roleName: json.data.RoleName || 'SuperAdmin',
              userId: userId ? String(userId) : null
            },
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
        let response;
        try {
          response = await axiosInstance.post('/api/v1/auth/admin-login', {
            usernameOrEmail: usernameOrEmail.trim(),
            password
          });
        } catch (postErr) {
          if (postErr.response?.status === 404) {
            response = await axiosInstance.post('/auth/admin-login', {
              usernameOrEmail: usernameOrEmail.trim(),
              password
            });
          } else {
            throw postErr;
          }
        }
        
        const json = response.data;
        const statusCode = json.data?.StatusCode ?? json.StatusCode ?? (json.success ? 200 : 401);
        const token = json.data?.token || json.token;
        
        if (statusCode === 200 && token) {
          let adminUserId = json.data?.UserId || json.data?.id;
          if (!adminUserId && token) {
            try {
              const payload = JSON.parse(atob(token.split('.')[1]));
              adminUserId = payload.sub || payload.id || payload.userId;
            } catch {}
          }
          return {
            user: { 
              username: json.data?.Username || json.Username || usernameOrEmail.trim(), 
              email: json.data?.Email || json.Email, 
              roleName: json.data?.RoleName || json.RoleName || 'Admin',
              role,
              userId: adminUserId ? String(adminUserId) : null
            },
            token: token,
            message: json.data?.Message || json.message
          };
        } else {
          throw new Error(json.data?.Message || json.Message || json.message || 'Invalid username/email or password');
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
        const response = await axiosInstance.post('/pharmacist-auth/login', {
          usernameOrEmail: usernameOrEmail.trim(),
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
            message: rawUser?.Message || json.message || 'Signed in successfully.'
          };
        } else {
          throw new Error(rawUser?.Message || json.message || 'Invalid username/email or password');
        }
      } catch (error) {
        const status = error.response?.status;
        const serverMessage = error.response?.data?.message || error.response?.data?.Message;

        if (status === 401) {
          throw new Error(serverMessage || 'Invalid username/email or password.');
        } else if (status === 403) {
          throw new Error(serverMessage || 'Pharmacist account is inactive. Please contact Super Admin.');
        } else if (status === 423) {
          throw new Error(serverMessage || 'Pharmacist account is locked (HTTP 423). Please contact Super Admin.');
        } else if (status === 500) {
          throw new Error('Something went wrong. Please try again.');
        }
        throw new Error(serverMessage || error.message || 'Pharmacist login failed.');
      }
    }

    // 5. DOCTOR LOGIN
    else if (role === 'doctor') {
      try {
        const response = await axiosInstance.post('/api/v1/doctor-auth/login', {
          usernameOrEmail: usernameOrEmail.trim(),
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