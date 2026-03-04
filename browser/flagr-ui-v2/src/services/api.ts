import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authHeader = error.response.headers['www-authenticate'];
      if (authHeader) {
        const match = authHeader.match(/"([^"]+)"/);
        if (match?.[1]) {
          window.location.href = match[1];
        }
      }
    }
    return Promise.reject(error);
  }
);
