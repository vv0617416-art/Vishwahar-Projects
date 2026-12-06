import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');
export const WS_URL = import.meta.env.VITE_WS_URL || `${API_URL.replace(/^http/, 'ws')}/ws/monitor`;
export const POLL_MS = Number(import.meta.env.VITE_POLL_SECONDS || 15) * 1000;
export const TOKEN_KEY = 'iot_token';

const http = axios.create({ baseURL: API_URL, timeout: 20000 });

http.interceptors.request.use((cfg) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

http.interceptors.response.use(
  (r) => r,
  (err) => {
    const onLogin = window.location.pathname.startsWith('/login');
    if (err.response?.status === 401 && !onLogin) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

/** Turn any FastAPI / Axios error into a readable sentence. */
export function errMsg(err) {
  if (!err.response) return 'Cannot reach the server. Check that the backend is running and VITE_API_URL is correct.';
  const d = err.response.data?.detail;
  if (typeof d === 'string') return d;
  if (Array.isArray(d)) return d.map((x) => `${(x.loc || []).slice(1).join('.')}: ${x.msg}`).join('; ');
  return err.message || 'Something went wrong';
}

const get = (url, params) => http.get(url, { params }).then((r) => r.data);
const post = (url, body) => http.post(url, body).then((r) => r.data);
const patch = (url, body) => http.patch(url, body).then((r) => r.data);
const del = (url) => http.delete(url).then((r) => r.data);

/**
 * The backend returns plain arrays with skip/limit (max 100) and no total.
 * listAll walks the pages (up to maxPages) so the UI can search/sort/paginate locally.
 */
export async function listAll(url, params = {}, { pageSize = 100, maxPages = 5 } = {}) {
  let all = [];
  for (let i = 0; i < maxPages; i++) {
    const page = await get(url, { ...params, skip: i * pageSize, limit: pageSize });
    all = all.concat(page);
    if (page.length < pageSize) break;
  }
  return all;
}

export const api = {
  // auth
  login: (email, password) => post('/auth/login', { email, password }),
  me: () => get('/auth/me'),
  // dashboard
  stats: () => get('/dashboard/stats'),
  // devices
  devices: (params) => listAll('/devices/', params),
  device: (id) => get(`/devices/${id}`),
  createDevice: (body) => post('/devices/', body),
  updateDevice: (id, body) => patch(`/devices/${id}`, body),
  deactivateDevice: (id) => del(`/devices/${id}`),
  // readings (newest first)
  deviceReadings: async (id, pages = 3) => {
    let all = [];
    for (let i = 0; i < pages; i++) {
      const page = await get(`/readings/device/${id}`, { skip: i * 100, limit: 100 });
      all = all.concat(page);
      if (page.length < 100) break;
    }
    return all;
  },
  sendReading: (id, body) => post(`/readings/${id}`, body),
  // alerts
  alerts: (params) => listAll('/alerts/', params),
  alert: (id) => get(`/alerts/${id}`),
  openAlerts: () => get('/alerts/', { status: 'OPEN', limit: 20 }),
  acknowledgeAlert: (id) => patch(`/alerts/${id}/acknowledge`),
  resolveAlert: (id, notes) => patch(`/alerts/${id}/resolve`, { status: 'RESOLVED', resolution_notes: notes || null }),
  // alert rules
  rules: (params) => listAll('/alert-rules/', params),
  rule: (id) => get(`/alert-rules/${id}`),
  createRule: (body) => post('/alert-rules/', body),
  updateRule: (id, body) => patch(`/alert-rules/${id}`, body),
  deactivateRule: (id) => del(`/alert-rules/${id}`),
  // maintenance
  tasks: (params) => listAll('/maintenance/tasks', params),
  createTask: (body) => post('/maintenance/tasks', body),
  updateTask: (id, body) => patch(`/maintenance/tasks/${id}`, body),
  taskLogs: (id) => get(`/maintenance/tasks/${id}/logs`),
  addTaskLog: (id, body) => post(`/maintenance/tasks/${id}/logs`, body),
  // notifications
  notifications: (params) => get('/notifications/', params),
  markRead: (id) => patch(`/notifications/${id}/read`),
  // admin
  users: (params) => listAll('/users/', params),
  createUser: (body) => post('/users/', body),
  updateUser: (id, body) => patch(`/users/${id}`, body),
  deactivateUser: (id) => del(`/users/${id}`),
  sites: (params) => listAll('/sites/', params),
  createSite: (body) => post('/sites/', body),
  updateSite: (id, body) => patch(`/sites/${id}`, body),
  deleteSite: (id) => del(`/sites/${id}`),
  organizations: (params) => listAll('/organizations/', params),
  createOrganization: (body) => post('/organizations/', body),
  updateOrganization: (id, body) => patch(`/organizations/${id}`, body),
  deactivateOrganization: (id) => del(`/organizations/${id}`),
};
