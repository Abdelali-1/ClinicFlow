import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { connectSocket } from "./socket.js";

const RealtimeContext = createContext({ socket: null, connected: false });

export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ socket: null, connected: false });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!user || !token) return undefined;

    const socket = connectSocket(token);
    setState({ socket, connected: false });
    socket.on("connect", () => setState({ socket, connected: true }));
    socket.on("disconnect", () => setState({ socket, connected: false }));

    return () => {
      socket.disconnect();
      setState({ socket: null, connected: false });
    };
  }, [user]);

  return (
    <RealtimeContext.Provider value={state}>
      {children}
    </RealtimeContext.Provider>
  );
}

export const useRealtimeStatus = () => useContext(RealtimeContext).connected;

// useRealtimeEvent(["appointment:created", "appointment:status"], () => reload())
export function useRealtimeEvent(events, handler) {
  const { socket } = useContext(RealtimeContext);
  const latest = useRef(handler);
  const list = Array.isArray(events) ? events : [events];
  const key = list.join("|");

  useEffect(() => {
    latest.current = handler;
  });

  useEffect(() => {
    if (!socket) return undefined;
    const fn = (payload) => latest.current(payload);
    list.forEach((e) => socket.on(e, fn));
    return () => list.forEach((e) => socket.off(e, fn));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, key]);
}
