
import { jwtVerify } from "jose";

export { Hub } from "./hub.js";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const EVENTS = new Set([
  "appointment:created",
  "appointment:status",
  "patient:changed",
]);

const enc = new TextEncoder();

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

// --------------------------------------------------
// Security helpers
// --------------------------------------------------

const sha256 = async (value) =>
  new Uint8Array(
    await crypto.subtle.digest("SHA-256", enc.encode(value)),
  );

async function safeEqual(a, b) {
  const [x, y] = await Promise.all([
    sha256(a),
    sha256(b),
  ]);

  let diff = 0;

  for (let i = 0; i < x.length; i++) {
    diff |= x[i] ^ y[i];
  }

  return diff === 0;
}

// --------------------------------------------------
// Durable Object
// --------------------------------------------------

const hub = (env) =>
  env.HUB.get(env.HUB.idFromName("staff"));

// --------------------------------------------------
// WebSocket authentication
// --------------------------------------------------

async function handleWs(request, env) {
  if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
    console.warn("[ws] Rejected: missing WebSocket upgrade");
    return new Response("Expected a WebSocket", {
      status: 426,
    });
  }

  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const origin = request.headers.get("Origin");

  if (!origin || !allowed.includes(origin)) {
    console.warn("[ws] Rejected: origin not allowed");
    return new Response("Forbidden", {
      status: 403,
    });
  }

  const ticket = new URL(request.url).searchParams.get("ticket");

  if (!ticket || !env.TICKET_SECRET) {
    console.warn("[ws] Rejected: missing ticket or configuration");
    return new Response("Unauthorized", {
      status: 401,
    });
  }

  try {
    const { payload } = await jwtVerify(
      ticket,
      enc.encode(env.TICKET_SECRET),
      {
        issuer: "clinicflow",
        audience: "realtime",
        algorithms: ["HS256"],
      },
    );

    if (!payload.sub) {
      throw new Error("Missing subject");
    }

    console.log("[ws] Ticket verified");
  } catch (error) {
    // Never log the ticket or secret.
    console.error("[ws] Ticket verification failed:", error.message);

    return new Response("Unauthorized", {
      status: 401,
    });
  }

  try {
    const response = await hub(env).fetch(request);

    console.log("[ws] WebSocket request forwarded to Hub:", response.status);

    return response;
  } catch (error) {
    console.error("[ws] Hub connection failed:", error.message);

    return new Response("WebSocket unavailable", {
      status: 503,
    });
  }
}

// --------------------------------------------------
// Broadcast authentication and validation
// --------------------------------------------------


async function handleBroadcast(request, env) {
  console.log("[broadcast] Request received:", {
    method: request.method,
    path: new URL(request.url).pathname,
  });

  if (request.method !== "POST") {
    return json({ message: "Method not allowed" }, 405);
  }

  const authorization = request.headers.get("Authorization") || "";

  const ok =
    env.BROADCAST_SECRET &&
    (await safeEqual(
      authorization,
      `Bearer ${env.BROADCAST_SECRET}`,
    ));

  if (!ok) {
    console.error("[broadcast] Unauthorized request");
    return json({ message: "Unauthorized" }, 401);
  }

  const raw = await request.text();

  if (raw.length > 2000) {
    return json({ message: "Too large" }, 413);
  }

  let msg;

  try {
    msg = JSON.parse(raw);
  } catch {
    console.error("[broadcast] Invalid JSON");
    return json({ message: "Bad JSON" }, 400);
  }

  console.log("[broadcast] Received event:", msg?.event);

  if (!EVENTS.has(msg?.event)) {
    console.error("[broadcast] Unknown event:", msg?.event);
    return json({ message: "Unknown event" }, 400);
  }

  const payload =
    msg.payload && typeof msg.payload === "object"
      ? msg.payload
      : {};

  const clean = {};

  for (const key of ["id", "status", "source"]) {
    if (
      typeof payload[key] === "string" &&
      payload[key].length <= 64
    ) {
      clean[key] = payload[key];
    }
  }

  try {
    const hubResponse = await hub(env).fetch(
      "https://hub/broadcast",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event: msg.event,
          payload: clean,
        }),
      },
    );

    const hubBody = await hubResponse.text();

    console.log("[broadcast] Hub response:", {
      status: hubResponse.status,
      body: hubBody.slice(0, 500),
    });

    if (!hubResponse.ok) {
      return json(
        { message: "Hub broadcast failed" },
        502,
      );
    }

    console.log("[broadcast] Successfully forwarded:", msg.event);

    return json({ ok: true });
  } catch (error) {
    console.error("[broadcast] Hub error:", error?.message);

    return json({ message: "Hub unavailable" }, 502);
  }
}


// --------------------------------------------------
// Worker entry point
// --------------------------------------------------

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/ws") {
      return handleWs(request, env);
    }

    if (pathname === "/broadcast") {
      return handleBroadcast(request, env);
    }

    if (pathname === "/health") {
      return json({
        status: "ok",
        service: "clinicflow-realtime",
      });
    }

    return new Response("Not found", {
      status: 404,
    });
  },
};
