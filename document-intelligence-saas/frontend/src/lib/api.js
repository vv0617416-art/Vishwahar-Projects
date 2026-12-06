import axios from 'axios';

export const TOKEN_KEY = 'docmind_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.includes('/auth/login')) {
      localStorage.removeItem(TOKEN_KEY);
      if (!window.location.pathname.startsWith('/login')) window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

/** Turn any axios/FastAPI error into a readable message. */
export function errMsg(e, fallback = 'Something went wrong. Please try again.') {
  if (e?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (!e?.response) {
    return e?.message === 'Network Error'
      ? 'Cannot reach the server. Is the backend running?'
      : e?.message || fallback;
  }
  const d = e.response.data?.detail;
  if (typeof d === 'string') return d;
  if (Array.isArray(d)) {
    return d.map((x) => `${(x.loc || []).slice(1).join('.')}: ${x.msg}`.replace(/^: /, '')).join('; ');
  }
  return fallback;
}
