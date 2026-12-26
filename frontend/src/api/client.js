import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const baseURL = `${rawBaseUrl.replace(/\/+$/, '')}/api`;

export const TOKEN_KEY = '3w_social_token';
export const USER_KEY = '3w_social_user';

const client = axios.create({
  baseURL,
  timeout: 65000, // Accommodates Render free-tier cold start (~60s)
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      const requestUrl = error.config?.url || '';
      const isAuthAttempt =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/signup');
      if (!isAuthAttempt) {
        window.dispatchEvent(new Event('auth:expired'));
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. The server may be waking up — please try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection or try again in a moment.';
  }
  return fallback;
};

export default client;
