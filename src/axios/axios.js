import axios from 'axios';

// 1. Base API URL
// Set VITE_API_BASE_URL in .env to point at a different backend.
const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
 // 'https://mwzfftvx-5000.inc1.devtunnels.ms';
 // 'http://10.10.10.50:5000/api/v1';
//  'https://h5n8sthj-5173.inc1.devtunnels.ms'
'https://4pcz775c-5000.inc1.devtunnels.ms/api/v1';
// 'https://mwzfftvx-5000.inc1.devtunnels.ms/api/v1';
// 'https://c1sr9524-5000.inc1.devtunnels.ms/';
//'https://w827bccp-5000.inc1.devtunnels.ms/api/v1';
// 'http://localhost:5000/api/v1';

const cleanBaseUrl = (rawBaseUrl || '').trim().replace(/\/+$/, '');
const BASE_URL = cleanBaseUrl.endsWith('/api/v1')
  ? cleanBaseUrl
  : `${cleanBaseUrl}/api/v1`;

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL.replace(/\/+$/, ''),
  headers: {
    'ngrok-skip-browser-warning': 'true',
    'Content-Type': 'application/json',
    'X-Tunnel-Skip-Anti-Phishing-Page': 'true',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Remove duplicate /api/v1 from endpoint (with or without leading slash)
    if (typeof config.url === 'string') {
      config.url = config.url.replace(/^\/?api\/v1(?=\/|$)/, '');
    }
    // Never force Content-Type for FormData so the browser sets multipart/form-data with boundary
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      if (typeof config.headers?.delete === 'function') {
        config.headers.delete('Content-Type');
      } else if (config.headers) {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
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

// In-flight GET request deduplication map
const inFlightGetRequests = new Map();
// Short-term response cache (protects against StrictMode remounts and rapid repeated triggers)
const getResponseCache = new Map();
const CACHE_TTL_MS = 5000;

// Helper to construct a unique deduplication key
export const getRequestDedupeKey = (config) => {
  const method = (config.method || 'get').toLowerCase();
  const url = (config.url || '').replace(/^\/api\/v1(?=\/|$)/, '');
  const params = config.params ? JSON.stringify(config.params) : '';
  const auth = config.headers?.Authorization || config.headers?.authorization || '';
  return `${method}:${url}:${params}:${auth}`;
};

// Clear in-flight and cache maps (e.g., on logout or cache reset)
export const clearInFlightRequests = () => {
  inFlightGetRequests.clear();
  getResponseCache.clear();
};

// Resolve default adapter safely across environments
const defaultAdapter =
  typeof axiosInstance.defaults.adapter === 'function'
    ? axiosInstance.defaults.adapter
    : typeof axios.getAdapter === 'function'
      ? axios.getAdapter(axiosInstance.defaults.adapter || ['xhr', 'http'])
      : axios.defaults.adapter;

// Wrap adapter to deduplicate identical concurrent in-flight GET requests and cache short-term
axiosInstance.defaults.adapter = function (config) {
  const method = (config.method || 'get').toLowerCase();
  const isGet = method === 'get';
  const force = Boolean(config.forceRefresh);

  // Invalidate matching cached responses on mutation requests
  if (!isGet) {
    const targetUrl = (config.url || '').replace(/^\/api\/v1(?=\/|$)/, '');
    const baseResource = targetUrl.split('?')[0].split('/')[1] || '';
    for (const key of getResponseCache.keys()) {
      if (key.includes(targetUrl) || (baseResource && key.includes(`/${baseResource}`))) {
        getResponseCache.delete(key);
      }
    }
    return defaultAdapter(config);
  }

  if (config.skipDedupe) {
    return defaultAdapter(config);
  }

  const key = getRequestDedupeKey(config);

  // 1. Check if cached response is still fresh (unless explicitly forced)
  if (!force && getResponseCache.has(key)) {
    const entry = getResponseCache.get(key);
    if (Date.now() - entry.time < CACHE_TTL_MS) {
      return Promise.resolve(entry.response);
    }
    getResponseCache.delete(key);
  }

  // 2. Check if identical request is currently in flight
  if (inFlightGetRequests.has(key)) {
    return inFlightGetRequests.get(key);
  }

  // 3. Dispatch single network request and cache resolved response
  const requestPromise = defaultAdapter(config)
    .then((response) => {
      getResponseCache.set(key, { time: Date.now(), response });
      return response;
    })
    .finally(() => {
      inFlightGetRequests.delete(key);
    });

  inFlightGetRequests.set(key, requestPromise);
  return requestPromise;
};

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
      clearInFlightRequests();
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('authUser');
      sessionStorage.removeItem('patient_profile');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
