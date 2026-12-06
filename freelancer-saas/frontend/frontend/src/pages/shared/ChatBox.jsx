import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";

// Real-time chat over the backend's /ws/projects/{project_id} WebSocket endpoint.
export default function ChatBox({ projectId }) {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("connecting");
  const [typingUser, setTypingUser] = useState(null);
  const wsRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    const base = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/^http/, "ws");
    const ws = new WebSocket(`${base}/ws/projects/${projectId}?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => setStatus("connected");
    ws.onclose = () => setStatus("disconnected");
    ws.onerror = () => setStatus("error");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "message") {
        setMessages((prev) => [...prev, data]);
      } else if (data.type === "typing" && data.user_id !== user.user_id) {
        setTypingUser(data.user_id);
        setTimeout(() => setTypingUser(null), 2000);
      } else if (data.type === "read") {
        setMessages((prev) => prev.map((m) => (m.id === data.message_id ? { ...m, is_read: true } : m)));
      }
    };

    return () => ws.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    if (!text.trim() || wsRef.current?.readyState !== 1) return;
    wsRef.current.send(JSON.stringify({ message: text }));
    setText("");
  };

  const handleTyping = (val) => {
    setText(val);
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: "typing" }));
    }
  };

  return (
    <div className="border border-slate-200 rounded-lg flex flex-col h-96">
      <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between">
        <span className="text-sm font-semibold">Project Chat</span>
        <span className={`text-xs ${status === "connected" ? "text-emerald-600" : "text-slate-400"}`}>
          {status}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2 bg-slate-50">
        {messages.length === 0 && (
          <p className="text-xs text-slate-400 text-center mt-4">No messages yet. Say hello!</p>
        )}
        {messages.map((m) => (
          <div
            key={m.id || Math.random()}
            className={`max-w-[75%] px-3 py-1.5 rounded-lg text-sm ${
              m.sender_id === user.user_id
                ? "bg-brand-500 text-white ml-auto"
                : "bg-white border border-slate-200"
            }`}
          >
            {m.message}
            {m.sender_id === user.user_id && (
              <span className="block text-[10px] opacity-70 mt-0.5">{m.is_read ? "Read" : "Sent"}</span>
            )}
          </div>
        ))}
        {typingUser && <p className="text-xs text-slate-400 italic">typing...</p>}
        <div ref={bottomRef} />
      </div>

      <div className="p-2 border-t border-slate-200 flex gap-2">
        <input
          className="input flex-1"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => handleTyping(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <button className="btn-primary" onClick={send}>Send</button>
      </div>
    </div>
  );
}
