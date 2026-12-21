
import http from "http";
import jwt from "jsonwebtoken";
import { io as connect } from "socket.io-client";
import { env } from "../config/env.js";
import {
  initRealtime,
  emitToStaff,
  closeRealtime,
} from "../realtime/index.js";

let server;
let url;

const clients = [];

const open = (auth = {}) => {
  const socket = connect(url, {
    auth,
    reconnection: false,
    transports: ["websocket"],
    forceNew: true,
    timeout: 3000,
  });

  clients.push(socket);
  return socket;
};

const once = (socket, event, timeoutMs = 4000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, handler);
      reject(new Error(`Timeout waiting for Socket.IO event: ${event}`));
    }, timeoutMs);

    const handler = (data) => {
      clearTimeout(timer);
      resolve(data);
    };

    socket.once(event, handler);
  });

const token = (options = {}) =>
  jwt.sign(
    {
      sub: "user-1",
      role: "staff",
    },
    env.jwtSecret,
    {
      expiresIn: "5m",
      ...options,
    },
  );

const closeClient = (socket) =>
  new Promise((resolve) => {
    if (!socket || !socket.connected) {
      socket?.disconnect();
      return resolve();
    }

    socket.once("disconnect", resolve);
    socket.disconnect();

    setTimeout(resolve, 500).unref?.();
  });

beforeAll(async () => {
  server = http.createServer();

  initRealtime(server);

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  url = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  // Close clients after every test to avoid cross-test events.
  const currentClients = clients.splice(0);

  await Promise.all(currentClients.map(closeClient));
});

afterAll(async () => {
  // Close Socket.IO and its internal resources.
  await closeRealtime();

  // Close HTTP server.
  if (server?.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});

describe("Realtime", () => {
  test("no token -> refused", async () => {
    const socket = open({});

    const error = await once(socket, "connect_error");

    expect(error.message).toBe("unauthorized");
  });

  test("garbage token -> refused", async () => {
    const socket = open({
      token: "not.a.token",
    });

    const error = await once(socket, "connect_error");

    expect(error.message).toBe("unauthorized");
  });

  test("expired token -> refused", async () => {
    const socket = open({
      token: token({
        expiresIn: -10,
      }),
    });

    const error = await once(socket, "connect_error");

    expect(error.message).toBe("unauthorized");
  });

  test("valid token receives staff events", async () => {
    const socket = open({
      token: token(),
    });

    await once(socket, "connect");

    const received = once(socket, "appointment:created");

    await emitToStaff("appointment:created", {
      id: "abc",
      source: "online",
    });

    await expect(received).resolves.toEqual({
      id: "abc",
      source: "online",
    });
  });

  test("events carry no personal data", async () => {
    const socket = open({
      token: token(),
    });

    await once(socket, "connect");

    const received = once(socket, "appointment:status");

    await emitToStaff("appointment:status", {
      id: "abc",
      status: "confirmed",
      patientName: "Sensitive Name",
      phone: "0612345678",
      cin: "AB123456",
      email: "patient@example.com",
    });

    const payload = await received;

    expect(payload).toEqual({
      id: "abc",
      status: "confirmed",
    });

    expect(JSON.stringify(payload)).not.toMatch(
      /name|phone|cin|email/i,
    );
  });

  test("a client cannot broadcast to the others", async () => {
    const clientA = open({
      token: token(),
    });

    const clientB = open({
      token: token(),
    });

    await Promise.all([
      once(clientA, "connect"),
      once(clientB, "connect"),
    ]);

    let received = false;

    clientB.on("appointment:created", () => {
      received = true;
    });

    clientA.emit("appointment:created", {
      id: "fake",
    });

    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(received).toBe(false);
  });

  test("unknown events are not broadcast", async () => {
    const socket = open({
      token: token(),
    });

    await once(socket, "connect");

    let received = false;

    socket.on("unknown:event", () => {
      received = true;
    });

    await emitToStaff("unknown:event", {
      id: "abc",
    });

    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(received).toBe(false);
  });
});
