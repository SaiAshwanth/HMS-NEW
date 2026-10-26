
import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://4pcz775c-5000.inc1.devtunnels.ms';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof config.url === 'string') {
      config.url = config.url.replace(/^\/?api\/v1(?=\/|$)/, '');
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

    const token =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('authToken')
        : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';

    const isAuthEndpoint =
      /(^|\/)(login|register)(\/|$|\?)/i.test(requestUrl);

    if (
      error.response?.status === 401 &&
      !isAuthEndpoint &&
      typeof window !== 'undefined'
    ) {
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('authUser');

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    } else if (error.message === 'Network Error' || !error.response) {
      error.networkDiagnostic =
        'The backend is unreachable or the network connection was interrupted. Check the API URL, backend status, and network access.';
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
