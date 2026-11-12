import axios from 'axios';

// Backend Base URL
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://w827bccp-5000.inc1.devtunnels.ms/api/v1';

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL.replace(/\/+$/, ''),
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Remove duplicate /api/v1 from endpoint
    if (typeof config.url === 'string') {
      config.url = config.url.replace(/^\/api\/v1(?=\/|$)/, '');
    }

    const shouldSkipAuth =
      config.skipAuth === true ||
      config.headers?.Authorization === false ||
      config.headers?.Authorization === null ||
      config.headers?.Authorization === '';

    if (shouldSkipAuth) {
      delete config.headers.Authorization;
      delete config.headers.skipAuth;
      return config;
    }

    const token = sessionStorage.getItem('authToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';

    const isAuthEndpoint =
      /(^|\/)(login|register)(\/|$|\?)/i.test(requestUrl);

    if (
      error.response?.status === 401 &&
      !isAuthEndpoint
    ) {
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

export default axiosInstance