import axios from 'axios';

// 1. Define your global Base URL here
// In development, route through Vite proxy (/api/v1) to prevent CORS and IP mismatch blocks.
// In production or when VITE_API_BASE_URL is explicitly configured, use that URL.

const BASE_URL =
  import.meta.env?.VITE_API_BASE_URL ||
  (import.meta.env?.DEV ? '/api/v1' : 'http://10.10.10.78:5000/api/v1');


// 2. Create the Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 3. Request Interceptor: Automatically attach the token to every outgoing request
axiosInstance.interceptors.request.use(
  (config) => {
    // If request URL starts with /api/v1, strip it to prevent duplication with baseURL
    if (config.url && config.url.startsWith('/api/v1')) {
      config.url = config.url.replace(/^\/api\/v1/, '');
    }

    // Retrieve the token from sessionStorage or localStorage
    const token =
      sessionStorage.getItem('authToken') ||
      localStorage.getItem('authToken') ||
      sessionStorage.getItem('token') ||
      localStorage.getItem('token');

    // If token exists, attach it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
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
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    } else if (error.message === 'Network Error' || !error.response) {
      error.networkDiagnostic =
        'Backend server at http://10.10.10.78:5000 is unreachable or network connection dropped.';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;