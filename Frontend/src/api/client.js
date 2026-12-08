import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '');

const TOKEN_KEY = 'goods_admin_token';

/** Admin bearer token persisted in localStorage (guarded: storage can be unavailable). */
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

export const http = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let unauthorizedHandler = null;
/** Called when an authenticated request gets 401 (expired / revoked token). */
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

http.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLogin && tokenStore.get()) {
      tokenStore.set(null);
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export const isCancel = (error) => axios.isCancel(error);

/**
 * Normalises an Axios error into { status, message, fieldErrors }.
 * Laravel 422 responses carry `errors: { field: [messages] }`.
 */
export function parseApiError(error) {
  const res = error?.response;

  if (!res) {
    return {
      status: 0,
      message: `Cannot reach the server at ${API_URL}. Please make sure the API is running.`,
      fieldErrors: {},
    };
  }

  const data = res.data || {};
  const fieldErrors = {};
  if (data.errors && typeof data.errors === 'object') {
    for (const [field, messages] of Object.entries(data.errors)) {
      fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages);
    }
  }

  let message = data.message || `Request failed with status ${res.status}`;
  if (res.status === 401) message = 'Your session has expired. Please sign in again.';
  if (res.status === 404) message = 'The requested item was not found.';
  if (res.status === 429) message = 'Too many attempts. Please wait a minute and try again.';
  if (res.status >= 500 && !import.meta.env.DEV) message = 'Something went wrong on the server.';

  return { status: res.status, message, fieldErrors };
}
