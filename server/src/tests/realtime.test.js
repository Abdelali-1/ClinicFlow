import http from "http";
import jwt from "jsonwebtoken";
import { io as connect } from "socket.io-client";
import { env } from "../config/env.js";
import { initRealtime, emitToStaff, closeRealtime } from "../realtime/index.js";

let server, url;
const clients = [];
const open = (auth) => {
  const s = connect(url, {
    auth,
    reconnection: false,
    transports: ["websocket"],
  });
  clients.push(s);
  return s;
};
const once = (s, event) => new Promise((resolve) => s.once(event, resolve));
const token = (opts = {}) =>
  jwt.sign({ sub: "user-1", role: "staff" }, env.jwtSecret, {
    expiresIn: "5m",
    ...opts,
  });

beforeAll(async () => {
  server = http.createServer();
  initRealtime(server);
  await new Promise((r) => server.listen(0, r));
  url = `http://localhost:${server.address().port}`;
});

afterAll(async () => {
  clients.forEach((c) => c.close());
  await closeRealtime();
});

describe("Realtime", () => {
  test("no token -> refused", async () => {
    const err = await once(open({}), "connect_error");
    expect(err.message).toBe("unauthorized");
  });

  test("garbage token -> refused", async () => {
    const err = await once(open({ token: "not.a.token" }), "connect_error");
    expect(err.message).toBe("unauthorized");
  });

  test("expired token -> refused", async () => {
    const err = await once(
      open({ token: token({ expiresIn: -10 }) }),
      "connect_error",
    );
    expect(err.message).toBe("unauthorized");
  });

  test("valid token receives staff events", async () => {
    const s = open({ token: token() });
    await once(s, "connect");
    const got = once(s, "appointment:created");
    emitToStaff("appointment:created", { id: "abc", source: "online" });
    expect(await got).toEqual({ id: "abc", source: "online" });
  });

  test("events carry no personal data", async () => {
    const s = open({ token: token() });
    await once(s, "connect");
    const got = once(s, "appointment:status");
    emitToStaff("appointment:status", { id: "abc", status: "confirmed" });
    expect(JSON.stringify(await got)).not.toMatch(/name|phone|cin|email/i);
  });

  test("a client cannot broadcast to the others", async () => {
    const a = open({ token: token() });
    const b = open({ token: token() });
    await Promise.all([once(a, "connect"), once(b, "connect")]);
    let received = false;
    b.on("appointment:created", () => {
      received = true;
    });
    a.emit("appointment:created", { id: "fake" });
    await new Promise((r) => setTimeout(r, 300));
    expect(received).toBe(false);
  });
});
