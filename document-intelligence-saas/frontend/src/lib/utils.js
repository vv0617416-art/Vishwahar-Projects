import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from './api';

export const cn = (...a) => a.filter(Boolean).join(' ');

export function formatBytes(n = 0) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

// Backend stores naive UTC timestamps; make sure the browser treats them as UTC.
export function toDate(d) {
  if (!d) return null;
  const s = String(d);
  return new Date(/([zZ]|[+-]\d\d:?\d\d)$/.test(s) ? s : `${s}Z`);
}
export const fmtDate = (d) =>
  d ? toDate(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
export const fmtDay = (d) => (d ? toDate(d).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—');

export function timeAgo(d) {
  const s = Math.max(1, Math.floor((Date.now() - toDate(d).getTime()) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage may be unavailable */
    }
  },
};

// "Recently accessed" has no backend endpoint, so it is tracked per user in the browser.
export function pushRecent(userId, doc) {
  const key = `docmind_recent_${userId}`;
  const list = store.get(key, []).filter((d) => d.id !== doc.id);
  list.unshift({ id: doc.id, title: doc.title, file_type: doc.file_type, at: new Date().toISOString() });
  store.set(key, list.slice(0, 6));
}
export const getRecent = (userId) => store.get(`docmind_recent_${userId}`, []);

export function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Tiny data-fetching hook: { data, loading, error, reload(silent) }. */
export function useFetch(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const counter = useRef(0);
  const reload = useCallback(async (silent = false) => {
    const id = ++counter.current;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fn();
      if (id === counter.current) setState({ data, loading: false, error: null });
    } catch (e) {
      if (id === counter.current) setState((s) => ({ ...s, loading: false, error: errMsg(e) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    if (enabled) reload();
    else setState((s) => ({ ...s, loading: false }));
  }, [reload, enabled]);
  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) };
}

export function useDebounced(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
