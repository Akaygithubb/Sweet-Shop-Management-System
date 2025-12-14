// src/api.js
import axios from 'axios';

// Create an Axios instance with a base URL for the API.
// Uses REACT_APP_API_URL if provided, falling back to http://localhost:3000 (backend default).
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000';
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT token in headers if available in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');  // Get the token from localStorage
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`; // Attach the token in the headers
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Global response interceptor to handle auth failures centrally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      // Remove possibly invalid token and notify app
      localStorage.removeItem('token');
      try { window.dispatchEvent(new CustomEvent('auth:expired')); } catch (e) {}
      // Optionally we could redirect to /login here, but leave control to UI
    }
    return Promise.reject(error);
  }
);

export default api;
