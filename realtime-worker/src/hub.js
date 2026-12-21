
import { DurableObject } from "cloudflare:workers";

const MAX_CONNECTIONS = 300;

export class Hub extends DurableObject {
  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (pathname === "/broadcast") {
      const message = await request.text();
      const sockets = this.ctx.getWebSockets();

      let sent = 0;
      let failed = 0;

      for (const ws of sockets) {
        try {
          ws.send(message);
          sent++;
        } catch (error) {
          failed++;
          console.error("[hub] WebSocket send failed:", error?.message);
        }
      }

      const result = {
        ok: true,
        connected: sockets.length,
        sent,
        failed,
      };

      console.log("[hub] Broadcast result:", result);

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      });
    }

    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("Expected a WebSocket", { status: 426 });
    }

    if (this.ctx.getWebSockets().length >= MAX_CONNECTIONS) {
      return new Response("Too many connections", { status: 503 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.ctx.acceptWebSocket(server);

    console.log("[hub] WebSocket accepted:", {
      connected: this.ctx.getWebSockets().length,
    });

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  webSocketMessage() {}

  webSocketClose(ws, code, reason) {
    try {
      ws.close(code, reason);
    } catch {
      // Ignore already closed sockets.
    }
  }

  webSocketError() {}
}
