
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

let io = null;

export function init(httpServer) {
  // Prevent accidental double initialization.
  if (io) {
    return io;
  }

  io = new Server(httpServer, {
    cors: {
      origin: [env.clientUrl],
      methods: ["GET", "POST"],
    },
    maxHttpBufferSize: 10_000,
  });

  // Authenticate connections.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("unauthorized"));
      }

      const payload = jwt.verify(token, env.jwtSecret);

      if (!["staff", "admin"].includes(payload.role)) {
        return next(new Error("unauthorized"));
      }

      if (!payload.sub || !payload.exp) {
        return next(new Error("unauthorized"));
      }

      socket.data.userId = payload.sub;
      socket.data.role = payload.role;
      socket.data.exp = payload.exp;

      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", async (socket) => {
    const room = `user:${socket.data.userId}`;

    try {
      // Maximum 5 simultaneous connections per user.
      const openSockets = await io.in(room).fetchSockets();

      if (openSockets.length >= 5) {
        socket.disconnect(true);
        return;
      }

      socket.join(room);
      socket.join("staff");

      // Disconnect when JWT expires.
      const ms = Math.max(
        0,
        socket.data.exp * 1000 - Date.now(),
      );

      const timer = setTimeout(
        () => socket.disconnect(true),
        Math.min(ms, 2 ** 31 - 1),
      );

      socket.on("disconnect", () => {
        clearTimeout(timer);
      });

      // No client-side broadcast handlers.
    } catch (error) {
      console.error("[socketio] Connection error:", error);
      socket.disconnect(true);
    }
  });

  console.log("[socketio] Server initialized");

  return io;
}

export const emit = (event, payload) => {
  if (!io) {
    console.warn("[socketio] Cannot emit: server not initialized");
    return false;
  }

  io.to("staff").emit(event, payload);

  return true;
};

export function close() {
  if (!io) {
    return Promise.resolve();
  }

  const current = io;
  io = null;

  return new Promise((resolve, reject) => {
    current.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}
