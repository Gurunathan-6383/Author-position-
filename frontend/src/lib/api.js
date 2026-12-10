import axios from 'axios';

export const TOKEN_KEY = 'apb_admin_token';
export const ADMIN_KEY = 'apb_admin_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 25000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && url.includes('/admin/') && !url.includes('/admin/auth/login')) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_KEY);
      if (window.location.pathname.startsWith('/admin') && !window.location.pathname.endsWith('/admin/login')) {
        window.location.assign('/admin/login?expired=1');
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return {};
  const map = {};
  for (const item of errors) {
    if (item?.field && !map[item.field]) map[item.field] = item.message;
  }
  return map;
}

export default api;
