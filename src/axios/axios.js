
import axios from 'axios';

// ======================================================
// 1. BASE API URL CONFIGURATION
// ======================================================

const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  'https://4pcz775c-5000.inc1.devtunnels.ms/api/v1';

const cleanBaseUrl = rawBaseUrl.trim().replace(/\/+$/, '');

const BASE_URL = cleanBaseUrl.endsWith('/api/v1')
  ? cleanBaseUrl
  : `${cleanBaseUrl}/api/v1`;

// ======================================================
// 2. CREATE AXIOS INSTANCE
// ======================================================

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'X-Tunnel-Skip-Anti-Phishing-Page': 'true',
  },
});

// ======================================================
// 3. REQUEST INTERCEPTOR
// ======================================================

axiosInstance.interceptors.request.use(
  (config) => {
    // Prevent duplicate /api/v1 in API endpoints
    if (typeof config.url === 'string') {
      config.url = config.url.replace(
        /^\/?api\/v1(?=\/|$)/,
        ''
      );
    }

    // Handle FormData and multipart file uploads
    if (
      typeof FormData !== 'undefined' &&
      config.data instanceof FormData
    ) {
      if (typeof config.headers?.delete === 'function') {
        config.headers.delete('Content-Type');
      } else if (config.headers) {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
    }

    // Check whether authentication should be skipped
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

    // Attach authentication token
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

// ======================================================
// 4. REQUEST DEDUPLICATION AND RESPONSE CACHE
// ======================================================

const inFlightGetRequests = new Map();
const getResponseCache = new Map();

const CACHE_TTL_MS = 5000;

// Generate unique request key
export const getRequestDedupeKey = (config) => {
  const method = (config.method || 'get').toLowerCase();

  const url = (config.url || '').replace(
    /^\/api\/v1(?=\/|$)/,
    ''
  );

  const params = config.params
    ? JSON.stringify(config.params)
    : '';

  const auth =
    config.headers?.Authorization ||
    config.headers?.authorization ||
    '';

  return `${method}:${url}:${params}:${auth}`;
};

// Clear request and response caches
export const clearInFlightRequests = () => {
  inFlightGetRequests.clear();
  getResponseCache.clear();
};

// ======================================================
// 5. RESOLVE DEFAULT AXIOS ADAPTER
// ======================================================

const defaultAdapter =
  typeof axiosInstance.defaults.adapter === 'function'
    ? axiosInstance.defaults.adapter
    : typeof axios.getAdapter === 'function'
      ? axios.getAdapter(
          axiosInstance.defaults.adapter || ['xhr', 'http']
        )
      : axios.defaults.adapter;

// ======================================================
// 6. CUSTOM REQUEST ADAPTER
// ======================================================

axiosInstance.defaults.adapter = function (config) {
  const method = (config.method || 'get').toLowerCase();
  const isGet = method === 'get';
  const force = Boolean(config.forceRefresh);

  // Invalidate matching cached responses on mutations
  if (!isGet) {
    const targetUrl = (config.url || '').replace(
      /^\/api\/v1(?=\/|$)/,
      ''
    );

    const baseResource =
      targetUrl.split('?')[0].split('/')[1] || '';

    for (const key of getResponseCache.keys()) {
      if (
        key.includes(targetUrl) ||
        (baseResource && key.includes(`/${baseResource}`))
      ) {
        getResponseCache.delete(key);
      }
    }

    return defaultAdapter(config);
  }

  // Allow requests to bypass deduplication
  if (config.skipDedupe) {
    return defaultAdapter(config);
  }

  const key = getRequestDedupeKey(config);

  // Return cached response if it is still valid
  if (!force && getResponseCache.has(key)) {
    const entry = getResponseCache.get(key);

    if (Date.now() - entry.time < CACHE_TTL_MS) {
      return Promise.resolve(entry.response);
    }

    getResponseCache.delete(key);
  }

  // Reuse identical requests that are already in progress
  if (inFlightGetRequests.has(key)) {
    return inFlightGetRequests.get(key);
  }

  // Execute request and cache the response
  const requestPromise = defaultAdapter(config)
    .then((response) => {
      getResponseCache.set(key, {
        time: Date.now(),
        response,
      });

      return response;
    })
    .finally(() => {
      inFlightGetRequests.delete(key);
    });

  inFlightGetRequests.set(key, requestPromise);

  return requestPromise;
};

// ======================================================
// 7. RESPONSE INTERCEPTOR
// ======================================================

axiosInstance.interceptors.response.use(
  (response) => response,

  (error) => {
    const requestUrl = error.config?.url || '';

    const isAuthEndpoint =
      /(^|\/)(login|register)(\/|$|\?)/i.test(requestUrl);

    // Log network errors for production debugging
    if (!error.response) {
      console.error('[API Network Error]', {
        baseURL: error.config?.baseURL || BASE_URL,
        endpoint: requestUrl,
        code: error.code,
        message: error.message,
      });
    }

    // Handle request timeout
    if (error.code === 'ECONNABORTED') {
      console.error(
        '[API Timeout] Backend did not respond within 30 seconds.'
      );
    }

    // Handle unauthorized sessions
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

// ======================================================
// 8. EXPORT AXIOS INSTANCE
// ======================================================

export default axiosInstance;
