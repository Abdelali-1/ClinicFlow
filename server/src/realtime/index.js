import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

let io = null;

export function initRealtime(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: [env.clientUrl], methods: ["GET", "POST"] }, // the landing page never connects
    maxHttpBufferSize: 10_000,
  });

  // only logged-in staff can connect
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("unauthorized"));
      const p = jwt.verify(token, env.jwtSecret);
      socket.data.userId = p.sub;
      socket.data.exp = p.exp;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", async (socket) => {
    const room = `user:${socket.data.userId}`;

    // at most 5 simultaneous connections per user
    const open = await io.in(room).fetchSockets();
    if (open.length >= 5) return socket.disconnect(true);

    socket.join(room);
    socket.join("staff");

    // close the connection when the token expires
    const ms = Math.max(0, socket.data.exp * 1000 - Date.now());
    const timer = setTimeout(
      () => socket.disconnect(true),
      Math.min(ms, 2 ** 31 - 1),
    );
    socket.on("disconnect", () => clearTimeout(timer));
    // no socket.on(...) for client events: the clients cannot send anything to the others
  });

  return io;
}

// no-op when the realtime server is not started (tests, scripts)
export const emitToStaff = (event, payload = {}) =>
  io?.to("staff").emit(event, payload);

export const closeRealtime = () =>
  new Promise((resolve) =>
    io
      ? io.close(() => {
          io = null;
          resolve();
        })
      : resolve(),
  );
