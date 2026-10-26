import axios from 'axios';

// 1. Define your global Base URL here
// const BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://192.168.0.105:5000/api/v1';
const BASE_URL = 'https://w827bccp-5000.inc1.devtunnels.ms/api/v1';

// 2. Create the Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// 3. Request Interceptor: Attach Bearer token when appropriate, prevent duplicate /api/v1, support public calls without token
axiosInstance.interceptors.request.use(
  (config) => {
    // Prevent duplicate /api/v1 if the request URL already starts with /api/v1
    if (config.url) {
      if (config.url.startsWith('/api/v1/')) {
        config.url = config.url.replace(/^\/api\/v1/, '');
      } else if (config.url === '/api/v1' || config.url === '/api/v1/') {
        config.url = '';
      }
    }

    // Auto-detect public auth endpoints to avoid sending stale tokens
    const isPublicAuthUrl =
      typeof config.url === 'string' &&
      (config.url.includes('login') ||
        config.url.includes('register') ||
        config.url.includes('forgot-password'));

    // Check if request explicitly opts out of Authorization (e.g. public registration/login)
    const shouldSkipAuth =
      config.skipAuth === true ||
      config.headers?.skipAuth === true ||
      config.headers?.Authorization === false ||
      config.headers?.Authorization === null ||
      config.headers?.Authorization === '' ||
      isPublicAuthUrl;

    if (shouldSkipAuth) {
      if (config.headers) {
        delete config.headers.Authorization;
        delete config.headers.skipAuth;
      }
      return config;
    }

    // Retrieve the token from sessionStorage
    const token = sessionStorage.getItem('authToken');

    // Attach Bearer token if present
    if (token && (!config.headers.Authorization || config.headers.Authorization === true)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 4. Response Interceptor: Handle session expiration (401) and network errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint =
      error.config?.url?.includes('login') ||
      error.config?.url?.includes('register');

    if (error.response?.status === 401 && !isAuthEndpoint && typeof window !== 'undefined') {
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
        'Backend server at http://10.10.10.142:5000/api/v1 is unreachable or network connection dropped.';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
