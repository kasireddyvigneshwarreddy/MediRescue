import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medirescue_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('medirescue_token')) {
      const path = window.location.pathname;
      if (path !== '/login' && path !== '/register') {
        localStorage.removeItem('medirescue_token');
        localStorage.removeItem('medirescue_user');
        window.dispatchEvent(new Event('medirescue:session-expired'));
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.status === 429) {
    const retryAfter = Number(error.response.headers?.['retry-after']);
    return retryAfter > 0
      ? `Too many requests. Please try again in ${retryAfter} seconds.`
      : 'Too many requests. Please wait a moment and try again.';
  }
  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
    return 'The request timed out. Please try again.';
  }
  if (error?.code === 'ERR_NETWORK' || (error?.request && !error?.response)) {
    return 'Unable to connect to MediRescue. Check your internet connection and try again.';
  }
  return error?.response?.data?.message || fallback;
}

export default api;
