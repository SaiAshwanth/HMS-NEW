
// import axios from 'axios';

// // 1. Base API URL - 
// const BASE_URL =
//   import.meta.env.VITE_API_BASE_URL ||
//   'https://h5n8sthj-5173.inc1.devtunnels.ms/api/v1';
// // 'http://10.10.10.54:5000/api/v1';


// // 2. Create Axios instance
// const axiosInstance = axios.create({
//   baseURL: BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//     'ngrok-skip-browser-warning': 'true',
//   },
// });

// // 3. Request interceptor: normalize URL and attach token

// axiosInstance.interceptors.request.use(
//   (config) => {
//     // Prevent duplicate /api/v1 prefixes
//     if (typeof config.url === 'string') {
//       config.url = config.url.replace(/^\/api\/v1(?=\/|$)/, '');
//     }

//     // Skip authentication only when explicitly requested
//     const shouldSkipAuth =
//       config.skipAuth === true ||
//       config.headers?.Authorization === false ||
//       config.headers?.Authorization === null ||
//       config.headers?.Authorization === '';

//     if (shouldSkipAuth) {
//       delete config.headers.Authorization;
//       delete config.headers.skipAuth;
//       return config;
//     }

//     // Get the current session token
//     const token =
//       typeof window !== 'undefined'
//         ? sessionStorage.getItem('authToken')
//         : null;

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     } else {
//       delete config.headers.Authorization;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );


// // 4. Response interceptor: handle authentication and network errors
// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const requestUrl = error.config?.url || '';

//     const isAuthEndpoint =
//       /(^|\/)(login|register)(\/|$|\?)/i.test(requestUrl);

//     if (
//       error.response?.status === 401 &&
//       !isAuthEndpoint &&
//       typeof window !== 'undefined'
//     ) {
//       sessionStorage.removeItem('authToken');
//       sessionStorage.removeItem('refreshToken');
//       sessionStorage.removeItem('authUser');

//       // Only redirect when the current page is not already the login page
//       if (window.location.pathname !== '/login') {
//         window.location.href = '/login';
//       }
//     } else if (error.message === 'Network Error' || !error.response) {
//       error.networkDiagnostic =
//         'The backend is unreachable or the network connection was interrupted. Check the API URL, backend status, and network access.';
//     }

//     return Promise.reject(error);
//   }
// );

// export default axiosInstance;






import axios from 'axios';

// 1. Base API URL
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://w827bccp-5000.inc1.devtunnels.ms/api/v1';
  // 'https://4pcz775c-5000.inc1.devtunnels.ms/api/v1'
  // 'http://10.10.10.54:5000/api/v1';
  

// 2. Create Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// 3. Request interceptor: normalize URL and attach token

axiosInstance.interceptors.request.use(
  (config) => {
    // Prevent duplicate /api/v1 prefixes
    if (typeof config.url === 'string') {
      config.url = config.url.replace(/^\/api\/v1(?=\/|$)/, '');
    }

    // Skip authentication only when explicitly requested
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

    // Get the current session token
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


// 4. Response interceptor: handle authentication and network errors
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

      // Only redirect when the current page is not already the login page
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
