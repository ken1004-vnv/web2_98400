const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

if (!API_BASE_URL) {
  console.warn('Warning: VITE_API_BASE_URL environment variable is not set. Defaulting to /api.');
}

export const config = {
  apiBaseUrl: API_BASE_URL,
};

console.log('API Base URL:', config.apiBaseUrl); 