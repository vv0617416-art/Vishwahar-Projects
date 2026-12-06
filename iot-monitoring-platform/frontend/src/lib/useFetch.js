import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from './api';
import { useLive } from '../context/LiveContext';

/**
 * Loads data and exposes { data, loading, error, reload }.
 * With { live: true } it refetches silently on every WebSocket / poll tick
 * (no skeleton flash, and a failed refresh keeps the last good data).
 */
export function useFetch(fn, deps = [], { live = false } = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const { tick } = useLive();
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const seq = useRef(0);

  const run = useCallback(async (silent) => {
    const id = ++seq.current;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fnRef.current();
      if (id === seq.current) setState({ data, loading: false, error: null });
    } catch (e) {
      if (id !== seq.current) return;
      setState((s) => (silent ? s : { data: null, loading: false, error: errMsg(e) }));
    }
  }, []);

  useEffect(() => {
    run(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (live && tick > 0) run(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  return { ...state, reload: () => run(false), refresh: () => run(true) };
}
