
import { env } from "../config/env.js";

let runtimeEnvPromise;

async function getRuntimeEnv() {
  runtimeEnvPromise ??= import("cloudflare:workers")
    .then((module) => module.env)
    .catch(() => null);

  return runtimeEnvPromise;
}

export async function emit(event, payload = {}) {
  try {
    const runtimeEnv = await getRuntimeEnv();

    // Cloudflare runtime secrets first, Node config as fallback.
    const secret =
      runtimeEnv?.BROADCAST_SECRET ||
      env.realtimeBroadcastSecret;

    if (!secret) {
      console.error("[realtime] Missing BROADCAST_SECRET");
      return false;
    }

    const init = {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ event, payload }),
      signal: AbortSignal.timeout(10000),
    };

    // IMPORTANT: exact binding name from Wrangler deployment.
    const binding = runtimeEnv?.REALTIME_SERVICE;

    let response;

    if (binding) {
      console.log("[realtime] Using REALTIME_SERVICE binding");
      response = await binding.fetch(
        "https://realtime/broadcast",
        init,
      );
    } else {
      if (!env.realtimeUrl) {
        console.error("[realtime] Missing REALTIME_URL");
        return false;
      }

      console.log("[realtime] Using public Worker URL");
      response = await fetch(
        `${env.realtimeUrl.replace(/\/+$/, "")}/broadcast`,
        init,
      );
    }

    const responseBody = await response.text();

    console.log("[realtime] Broadcast response:", {
      status: response.status,
      body: responseBody.slice(0, 500),
    });

    return response.ok;
  } catch (error) {
    console.error("[realtime] Broadcast error:", {
      name: error?.name,
      message: error?.message,
    });

    return false;
  }
}

export async function close() {}
