import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { POLL_MS, WS_URL } from '../lib/api';

const LiveCtx = createContext({ status: 'connecting', tick: 0, lastEvent: null });
export const useLive = () => useContext(LiveCtx);

/**
 * Connects to the backend WebSocket (/ws/monitor). Every pushed message bumps `tick`,
 * which makes live pages refetch silently. A slow poll also bumps `tick`, so the UI keeps
 * updating even if the backend has not broadcast anything yet.
 */
export function LiveProvider({ children }) {
  const [status, setStatus] = useState('connecting');
  const [tick, setTick] = useState(0);
  const [lastEvent, setLastEvent] = useState(null);
  const bumpTimer = useRef(null);

  const scheduleBump = useCallback(() => {
    clearTimeout(bumpTimer.current);
    bumpTimer.current = setTimeout(() => setTick((t) => t + 1), 500);
  }, []);

  useEffect(() => {
    let ws;
    let retry = 0;
    let closed = false;
    let pingTimer;
    let retryTimer;

    const connect = () => {
      setStatus(retry ? 'reconnecting' : 'connecting');
      try {
        ws = new WebSocket(WS_URL);
      } catch {
        setStatus('offline');
        return;
      }
      ws.onopen = () => {
        retry = 0;
        setStatus('live');
        pingTimer = setInterval(() => ws.readyState === 1 && ws.send('ping'), 25000);
      };
      ws.onmessage = (e) => {
        let msg;
        try {
          msg = JSON.parse(e.data);
        } catch {
          return;
        }
        if (msg.type === 'pong') return;
        setLastEvent({ ...msg, at: Date.now() });
        scheduleBump();
      };
      ws.onclose = () => {
        clearInterval(pingTimer);
        if (closed) return;
        setStatus('reconnecting');
        retry += 1;
        retryTimer = setTimeout(connect, Math.min(15000, 1000 * 2 ** retry));
      };
      ws.onerror = () => ws.close();
    };

    connect();
    const poll = setInterval(() => setTick((t) => t + 1), POLL_MS);
    return () => {
      closed = true;
      clearInterval(poll);
      clearInterval(pingTimer);
      clearTimeout(retryTimer);
      clearTimeout(bumpTimer.current);
      if (ws) ws.close();
    };
  }, [scheduleBump]);

  return <LiveCtx.Provider value={{ status, tick, lastEvent }}>{children}</LiveCtx.Provider>;
}
