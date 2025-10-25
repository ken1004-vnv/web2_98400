// src/lib/axios.ts
import axios from 'axios';
import { config } from '../config'; // Import config

const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  });

// Request Interceptor: Attach JWT token to requests if available
apiClient.interceptors.request.use(
  (axiosConfig) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      axiosConfig.headers.Authorization = `Bearer ${token}`;
    }
    return axiosConfig;
  },
  (error) => {
    console.error('Request Interceptor Error:', error);
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response || error.message || error);
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized access - 401. Potentially redirecting to login...');
       localStorage.removeItem('authToken');
       if (window.location.pathname !== '/login') { 
         window.location.href = '/login?sessionExpired=true';
       }
    }

    // Example: Handle 403 Forbidden
    if (error.response && error.response.status === 403) {
       console.warn('Forbidden access - 403.');
       // Optionally show a notification or redirect to an 'access denied' page
    }

    // Let the calling code handle other specific errors
    return Promise.reject(error);
  }
);

export default apiClient;