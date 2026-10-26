import axios from 'axios';

// 1. Centralized Base URL configuration
// Using an empty string directs requests to the current frontend origin (e.g. http://localhost:5173 or 5174),
// which Vite proxies to http://192.168.0.196:5000 to eliminate browser CORS errors.
const BASE_URL = import.meta.env?.VITE_API_BASE_URL || '';

// 2. Create the Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,

  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// 3. Request Interceptor: Normalize URLs and attach auth token
axiosInstance.interceptors.request.use(
  (config) => {
    // Normalize request path so that all requests cleanly route through /api/v1
    if (config.url) {
      let cleanUrl = config.url.startsWith('/') ? config.url : `/${config.url}`;

      // Clean up any accidental duplicate prefixes
      cleanUrl = cleanUrl.replace(/^\/api\/v1\/api\/v1/, '/api/v1');

      // If missing /api prefix (e.g. /superadmin/users or /pharmacist-profile), route via /api/v1
      if (!cleanUrl.startsWith('/api')) {
        cleanUrl = `/api/v1${cleanUrl}`;
      }

      config.url = cleanUrl;
    }

    // Retrieve the token from sessionStorage
    const token = sessionStorage.getItem('authToken');

    // If token exists and auth is not skipped, attach it to the Authorization header
    if (token && !config.skipAuth && config.headers?.Authorization !== false) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (config.skipAuth || config.headers?.Authorization === false) {
      delete config.headers.Authorization;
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
