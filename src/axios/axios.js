import axios from 'axios';

// 1. Base API URL
// Configured to https://w827bccp-5000.inc1.devtunnels.ms
const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  // 'https://4pcz775c-5000.inc1.devtunnels.ms/api/v1';
  'https://w827bccp-5000.inc1.devtunnels.ms/api/v1';
  // 'http://localhost:5000/api/v1';
  // 'https://mwzfftvx-5000.inc1.devtunnels.ms/api/v1';
  // 'http://192.168.0.193:5000/api/v1';

const cleanBaseUrl = (rawBaseUrl || '').trim().replace(/\/+$/, '');
const BASE_URL = cleanBaseUrl.endsWith('/api/v1')
  ? cleanBaseUrl
  : `${cleanBaseUrl}/api/v1`;

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL.replace(/\/+$/, ''),
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// 3. Request interceptor: normalize URL and attach token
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

// 4. Response interceptor: handle authentication and network errors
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

export default axiosInstance;
