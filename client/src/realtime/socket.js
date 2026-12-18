import { io } from "socket.io-client";

const apiUrl = import.meta.env.VITE_API_URL || "/api";
// the socket lives on the API server, without the /api path
const origin = apiUrl.startsWith("http")
  ? new URL(apiUrl).origin
  : window.location.origin;

export const connectSocket = (token) =>
  io(origin, { auth: { token }, reconnectionDelayMax: 10_000 });
