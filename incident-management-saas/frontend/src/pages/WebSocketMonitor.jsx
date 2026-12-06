
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  Activity,
  CheckCircle2,
  CircleAlert,
  Plug,
  PlugZap,
  RefreshCw,
  Send,
  Wifi,
  WifiOff,
} from "lucide-react";
import api from "../api/client";
import "./WebSocketMonitor.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function getWebSocketUrl(token) {
  const url = new URL(API_BASE_URL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = `${url.pathname.replace(/\/$/, "")}/ws/notifications`;
  url.search = "";
  url.searchParams.set("token", token);
  return url.toString();
}

export default function WebSocketMonitor() {
  const socketRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const mountedRef = useRef(false);
  const manualCloseRef = useRef(false);

  const [connectionStatus, setConnectionStatus] = useState("DISCONNECTED");
  const [testMessage, setTestMessage] = useState(
    "This is a WebSocket test notification."
  );
  const [sending, setSending] = useState(false);
  const [events, setEvents] = useState([]);
  const [lastConnected, setLastConnected] = useState(null);

  const addEvent = useCallback((type, message) => {
    setEvents((current) =>
      [
        {
          id: `${Date.now()}-${Math.random()}`,
          type,
          message,
          time: new Date().toLocaleString(),
        },
        ...current,
      ].slice(0, 20)
    );
  }, []);

  const connect = useCallback(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setConnectionStatus("DISCONNECTED");
      toast.error("Please log in before connecting to WebSocket.");
      return;
    }

    if (
      socketRef.current &&
      (socketRef.current.readyState === WebSocket.OPEN ||
        socketRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    manualCloseRef.current = false;
    setConnectionStatus("CONNECTING");

    let socket;

    try {
      socket = new WebSocket(getWebSocketUrl(token));
      socketRef.current = socket;
    } catch {
      setConnectionStatus("DISCONNECTED");
      toast.error("Could not create WebSocket connection.");
      return;
    }

    socket.onopen = () => {
      if (!mountedRef.current) return;

      setConnectionStatus("CONNECTED");
      setLastConnected(new Date().toLocaleString());
      addEvent("CONNECTED", "WebSocket connection established.");
      toast.success("WebSocket connected.");
    };

    socket.onmessage = (event) => {
      if (!mountedRef.current) return;

      try {
        const data = JSON.parse(event.data);
        const message =
          data.message || JSON.stringify(data, null, 2);

        addEvent(data.type || "MESSAGE", message);

        if (data.type === "TEST_NOTIFICATION") {
          toast.success(message);
        } else {
          toast.info(message);
        }
      } catch {
        addEvent("MESSAGE", event.data);
        toast.info("A WebSocket message was received.");
      }
    };

    socket.onerror = () => {
      if (mountedRef.current) {
        addEvent("ERROR", "WebSocket connection error.");
      }
    };

    socket.onclose = () => {
      if (!mountedRef.current) return;

      setConnectionStatus("DISCONNECTED");
      addEvent("DISCONNECTED", "WebSocket connection closed.");

      if (!manualCloseRef.current) {
        reconnectTimerRef.current = setTimeout(() => {
          if (mountedRef.current && !manualCloseRef.current) {
            connect();
          }
        }, 3000);
      }
    };
  }, [addEvent]);

  const disconnect = useCallback(() => {
    manualCloseRef.current = true;

    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    const socket = socketRef.current;
    socketRef.current = null;

    if (socket) {
      socket.close(1000, "Disconnected by user");
    }

    setConnectionStatus("DISCONNECTED");
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await api.get("/ws/notifications/status");
      const data = response.data;

      addEvent(
        "BACKEND_STATUS",
        data.message || `Connected: ${data.connected}`
      );

      toast.info(data.message || "Backend status received.");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to check backend WebSocket status."
      );
    }
  };

  const sendTestNotification = async (event) => {
    event.preventDefault();

    if (connectionStatus !== "CONNECTED") {
      toast.error("Connect WebSocket before sending a test notification.");
      return;
    }

    if (!testMessage.trim()) {
      toast.error("Enter a test notification message.");
      return;
    }

    try {
      setSending(true);

      const response = await api.post("/ws/notifications/test", {
        message: testMessage.trim(),
      });

      addEvent(
        "TEST_SENT",
        response.data.message || "Test notification sent."
      );

      toast.success(response.data.message || "Test notification sent.");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to send test notification."
      );
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      manualCloseRef.current = true;

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }

      if (socketRef.current) {
        socketRef.current.onopen = null;
        socketRef.current.onmessage = null;
        socketRef.current.onerror = null;
        socketRef.current.onclose = null;
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [connect]);

  const connected = connectionStatus === "CONNECTED";

  return (
    <main className="ws-monitor-page">
      <header className="ws-monitor-header">
        <div className="ws-monitor-title">
          <div className="ws-monitor-title-icon">
            <Activity size={25} />
          </div>
          <div>
            <h1>WebSocket Monitor</h1>
            <p>Real-time notification connection and testing</p>
          </div>
        </div>

        <span
          className={`ws-status-badge ${
            connected ? "is-connected" : "is-disconnected"
          }`}
        >
          {connected ? <Wifi size={16} /> : <WifiOff size={16} />}
          {connectionStatus}
        </span>
      </header>

      <section className="ws-monitor-grid">
        <article className="ws-monitor-card">
          <div className="ws-card-top">
            <span>Connection Status</span>
            <PlugZap size={21} />
          </div>

          <h2 className={connected ? "ws-green" : "ws-red"}>
            {connectionStatus}
          </h2>

          <p>
            {connected
              ? "Your browser is connected to the notification WebSocket."
              : "No active browser WebSocket connection."}
          </p>

          <div className="ws-card-actions">
            <button
              type="button"
              className="ws-primary-button"
              onClick={connect}
              disabled={
                connectionStatus === "CONNECTED" ||
                connectionStatus === "CONNECTING"
              }
            >
              <Plug size={16} />
              {connectionStatus === "CONNECTING"
                ? "Connecting..."
                : "Connect"}
            </button>

            <button
              type="button"
              className="ws-secondary-button"
              onClick={disconnect}
              disabled={connectionStatus === "DISCONNECTED"}
            >
              <WifiOff size={16} />
              Disconnect
            </button>
          </div>
        </article>

        <article className="ws-monitor-card">
          <div className="ws-card-top">
            <span>Last Connected</span>
            <CheckCircle2 size={21} />
          </div>

          <h2 className="ws-date-value">
            {lastConnected || "Not connected yet"}
          </h2>

          <p>
            This timestamp updates when a WebSocket connection opens.
          </p>

          <button
            type="button"
            className="ws-secondary-button ws-full-button"
            onClick={checkBackendStatus}
          >
            <RefreshCw size={16} />
            Check Backend Status
          </button>
        </article>
      </section>

      <section className="ws-monitor-card ws-test-card">
        <div className="ws-section-heading">
          <div>
            <h2>Test Notification</h2>
            <p>
              Send a test event to your currently connected user.
            </p>
          </div>
          <Send size={22} />
        </div>

        <form onSubmit={sendTestNotification}>
          <label htmlFor="ws-test-message">Message</label>
          <textarea
            id="ws-test-message"
            value={testMessage}
            onChange={(event) => setTestMessage(event.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Enter your test message"
          />

          <div className="ws-form-footer">
            <span>{testMessage.length}/500 characters</span>
            <button
              type="submit"
              className="ws-primary-button"
              disabled={!connected || sending || !testMessage.trim()}
            >
              <Send size={16} />
              {sending ? "Sending..." : "Send Test Notification"}
            </button>
          </div>

          {!connected && (
            <p className="ws-inline-warning">
              <CircleAlert size={15} />
              Connect first to enable test notifications.
            </p>
          )}
        </form>
      </section>

      <section className="ws-monitor-card ws-events-card">
        <div className="ws-section-heading">
          <div>
            <h2>Connection Activity</h2>
            <p>Latest WebSocket events from this browser session.</p>
          </div>
          <button
            type="button"
            className="ws-secondary-button"
            onClick={() => setEvents([])}
          >
            Clear
          </button>
        </div>

        {events.length === 0 ? (
          <div className="ws-empty-state">
            <Activity size={27} />
            <strong>No activity yet</strong>
            <span>Connection events will appear here.</span>
          </div>
        ) : (
          <div className="ws-event-list">
            {events.map((item) => (
              <article className="ws-event-item" key={item.id}>
                <div className="ws-event-dot" />
                <div className="ws-event-content">
                  <div className="ws-event-heading">
                    <strong>{item.type.replaceAll("_", " ")}</strong>
                    <time>{item.time}</time>
                  </div>
                  <p>{item.message}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
