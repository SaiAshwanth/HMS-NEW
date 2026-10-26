import axios from 'axios';

// 1. Define your global Base URL here (supports Vercel env variable override)
const BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'https://calculate-gurgling-passport.ngrok-free.dev';

// 2. Create the Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,

  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// 3. Request Interceptor: Automatically attach the token to every outgoing request
axiosInstance.interceptors.request.use(
  (config) => {
    // Retrieve the token from sessionStorage
    const token = sessionStorage.getItem('authToken');

    // If token exists, attach it to the Authorization header[cite: 13, 14]
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 4. Response Interceptor: a 401 means the token is missing/expired/invalid — clear the
// session and send the user back to login (per API guide: "on 401, send the user back to login").
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('authUser');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
