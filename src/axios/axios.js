import axios from 'axios';

// 1. Define your global Base URL here
const BASE_URL = 'http://192.168.0.168:5000';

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

export default axiosInstance;