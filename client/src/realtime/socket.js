import api from "../api/client";

const apiUrl = import.meta.env.VITE_API_URL || "/api";
const apiOrigin = apiUrl.startsWith("http") ? new URL(apiUrl).origin : window.location.origin;

const realtimeUrl = (import.meta.env.VITE_REALTIME_URL || "").replace(/\/$/, "");
const wsBase = realtimeUrl.replace(/^http/, "ws");

// "socketio" (local), "worker" (production) or "off"
const MODE =
  import.meta.env.VITE_REALTIME_MODE || (realtimeUrl ? "worker" : "socketio");

// Same small interface in every mode (on / off / disconnect), so RealtimeContext.jsx does not change.
export function connectSocket(token) {
  const handlers = new Map(); // event -> Set(fn)
  let stopped = false;
  let close = () => {};

  const emit = (event, payload) => handlers.get(event)?.forEach((fn) => fn(payload));

  /* ---------- local: Socket.IO ---------- */
  async function startSocketIo() {
    const { io } = await import("socket.io-client"); // loaded only in this mode
    if (stopped) return;
    const socket = io(apiOrigin, { auth: { token }, reconnectionDelayMax: 10_000 });
    socket.on("connect", () => emit("connect"));
    socket.on("disconnect", () => emit("disconnect"));
    socket.onAny((event, payload) => emit(event, payload));
    close = () => socket.disconnect();
  }

  /* ---------- production: Cloudflare Worker (native WebSocket) ---------- */
  function startWorker() {
    let ws = null;
    let delay = 1000;
    let timer = null;

    const retry = () => {
      if (stopped) return;
      timer = setTimeout(open, delay);
      delay = Math.min(delay * 2, 10_000); // wait longer after each failure, up to 10 s
    };

    async function open() {
      if (stopped) return;
      try {
        const { data } = await api.post("/realtime/ticket");
        if (stopped) return;
        ws = new WebSocket(`${wsBase}/ws?ticket=${encodeURIComponent(data.ticket)}`);
        ws.onopen = () => { delay = 1000; emit("connect"); };
        ws.onmessage = (e) => {
          try {
            const { event, payload } = JSON.parse(e.data);
            emit(event, payload);
          } catch { /* ignore a malformed message */ }
        };
        ws.onclose = () => { emit("disconnect"); retry(); };
      } catch {
        retry();
      }
    }

    open();
    close = () => { clearTimeout(timer); ws?.close(); };
  }

  if (MODE === "socketio") startSocketIo();
  else if (MODE === "worker" && wsBase) startWorker();
  // MODE "off": the app runs without live updates

  return {
    on: (event, fn) => {
      if (!handlers.has(event)) handlers.set(event, new Set());
      handlers.get(event).add(fn);
    },
    off: (event, fn) => handlers.get(event)?.delete(fn),
    disconnect: () => { stopped = true; close(); },
  };
}