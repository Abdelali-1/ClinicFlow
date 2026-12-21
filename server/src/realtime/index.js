
import { env } from "../config/env.js";
import * as socketio from "./socketio.provider.js";
import * as worker from "./worker.provider.js";

const PROVIDERS = {
  socketio,
  worker,
};

const EVENTS = new Set([
  "appointment:created",
  "appointment:status",
  "patient:changed",
]);

// Tests always use Socket.IO.
// Production uses the provider configured in environment variables.
const getActiveProvider = () => {
  if (process.env.NODE_ENV === "test") {
    return socketio;
  }

  return PROVIDERS[env.realtimeProvider] ?? null;
};

const getProviderName = () => {
  if (process.env.NODE_ENV === "test") {
    return "socketio";
  }

  return env.realtimeProvider;
};

export function cleanPayload(payload = {}) {
  const out = {};

  for (const key of ["id", "status", "source"]) {
    if (
      typeof payload[key] === "string" &&
      payload[key].length <= 64
    ) {
      out[key] = payload[key];
    }
  }

  return out;
}

export function initRealtime(httpServer) {
  const provider = getActiveProvider();

  if (!provider) {
    console.warn(
      "[realtime] No active provider:",
      getProviderName(),
    );
    return false;
  }

  provider.init?.(httpServer);

  console.log(
    "[realtime] Initialized:",
    getProviderName(),
  );

  return true;
}

export async function emitToStaff(event, payload = {}) {
  console.log("[realtime] Requested:", event);

  const provider = getActiveProvider();

  if (!provider) {
    console.warn("[realtime] No active provider");
    return false;
  }

  if (!EVENTS.has(event)) {
    console.warn("[realtime] Invalid event:", event);
    return false;
  }

  const clean = cleanPayload(payload);

  try {
    console.log("[realtime] Provider started:", getProviderName());

    const result = await provider.emit(event, clean);

    console.log("[realtime] Provider finished:", {
      event,
      result,
    });

    return result !== false;
  } catch (error) {
    console.error("[realtime] Provider threw:", {
      event,
      name: error?.name,
      message: error?.message,
    });

    return false;
  }
}

export async function closeRealtime() {
  const provider = getActiveProvider();

  if (!provider?.close) {
    return;
  }

  await provider.close();

  console.log(
    "[realtime] Closed:",
    getProviderName(),
  );
}
