import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const getBaseUrl = (): string => {
  const envUrl = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_API_URL;
  if (envUrl) {
    return envUrl;
  }
  return (import.meta as ImportMeta & { env: Record<string, string | boolean | undefined> }).env.DEV
    ? '/api'
    : 'https://mini-hrm-leave-portal.onrender.com/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// FIX BUG-009: Auto-retry ngầm khi server Cold Start / mất kết nối tạm thời
interface RetryConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;
    if (
      config &&
      (!error.response || error.response.status >= 502) &&
      (config._retryCount || 0) < 2
    ) {
      config._retryCount = (config._retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 2500 * config._retryCount!));
      return api(config);
    }

    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;