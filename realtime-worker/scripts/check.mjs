import WebSocket from "ws";

const need = [
  "API_URL",
  "WORKER_URL",
  "ORIGIN",
  "BROADCAST_SECRET",
  "EMAIL",
  "PASSWORD",
];
const missing = need.filter((k) => !process.env[k]);
if (missing.length) {
  console.error("Missing environment variables:", missing.join(", "));
  process.exit(1);
}

const API = process.env.API_URL.replace(/\/$/, ""); // https://xxx.onrender.com/api
const WORKER = process.env.WORKER_URL.replace(/\/$/, ""); // https://xxx.workers.dev
const { ORIGIN, BROADCAST_SECRET, EMAIL, PASSWORD } = process.env;

const ok = (m) => console.log("  OK   " + m);
const fail = (m) => {
  console.log("  FAIL " + m);
  process.exit(1);
};
const body = async (res) => res.json().catch(() => ({}));
const wait = async (fn, ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (fn()) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
};
const long = { signal: AbortSignal.timeout(90_000) }; // Render can need a minute to wake up

console.log("1. Worker is online");
let r = await fetch(`${WORKER}/health`);
r.ok
  ? ok(`/health answers (${r.status})`)
  : fail(
      `/health returned ${r.status}: wrong WORKER_URL, or the Worker is not deployed`,
    );

console.log("2. Broadcast door is locked");
r = await fetch(`${WORKER}/broadcast`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ event: "patient:changed" }),
});
r.status === 401
  ? ok("401 without the secret")
  : fail(`expected 401, got ${r.status}`);

console.log("3. Login on the API");
r = await fetch(`${API}/auth/login`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  ...long,
});
const login = await body(r);
if (!r.ok || !login.token)
  fail(
    `login failed (${r.status}): wrong API_URL (it must end with /api), or wrong credentials`,
  );
ok("logged in");
const auth = {
  authorization: `Bearer ${login.token}`,
  "content-type": "application/json",
};

console.log("4. Ticket from the API");
r = await fetch(`${API}/realtime/ticket`, {
  method: "POST",
  headers: auth,
  ...long,
});
const t = await body(r);
if (r.status === 503) fail("Render has no TICKET_SECRET");
if (r.status === 404)
  fail(
    "/realtime/ticket does not exist: the route is not deployed on Render (push the code, and check app.js)",
  );
if (!r.ok || !t.ticket) fail(`ticket failed (${r.status})`);
ok("ticket received");

console.log("5. WebSocket handshake");
const events = [];
const ws = new WebSocket(
  WORKER.replace(/^http/, "ws") + `/ws?ticket=${encodeURIComponent(t.ticket)}`,
  {
    headers: { Origin: ORIGIN },
  },
);
ws.on("message", (m) => {
  try {
    events.push(JSON.parse(m.toString()));
  } catch {
    /* ignore */
  }
});
await new Promise((resolve) => {
  ws.on("open", resolve);
  ws.on("unexpected-response", (_req, res) => {
    const hint =
      res.statusCode === 403
        ? "ORIGIN is not in ALLOWED_ORIGINS (wrangler.toml), or you did not redeploy"
        : res.statusCode === 401
          ? "TICKET_SECRET (Cloudflare) differs from TICKET_SECRET (Render)"
          : "see `npx wrangler tail`";
    fail(`handshake refused (${res.statusCode}): ${hint}`);
  });
  ws.on("error", (e) => fail(`socket error: ${e.message}`));
  setTimeout(() => fail("handshake timeout"), 15_000);
});
ok("WebSocket open");

console.log("6. Worker -> Durable Object -> socket");
r = await fetch(`${WORKER}/broadcast`, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${BROADCAST_SECRET}`,
  },
  body: JSON.stringify({ event: "patient:changed" }),
});
const b = await body(r);
if (r.status === 401)
  fail("BROADCAST_SECRET here differs from the one stored in Cloudflare");
if (!r.ok) fail(`broadcast returned ${r.status}`);
ok(`broadcast accepted, connected browsers: ${b.connected ?? "?"}`);
(await wait(() => events.length > 0, 5000))
  ? ok("event received on the socket")
  : fail(
      "broadcast accepted but nothing arrived: Durable Object problem, run `npx wrangler tail`",
    );

console.log("7. API -> Worker (the link Render uses)");
events.length = 0;
const cin = "Z" + Date.now().toString().slice(-8);
r = await fetch(`${API}/patients`, {
  method: "POST",
  headers: auth,
  body: JSON.stringify({
    fullName: "Realtime Check",
    cin,
    phone: "0600000000",
    birthDate: "1990-01-01",
  }),
  ...long,
});
const created = await body(r);
if (r.status !== 201) fail(`could not create the test patient (${r.status})`);
const got = await wait(
  () => events.some((e) => e.event === "patient:changed"),
  15_000,
);
await fetch(`${API}/patients/${created.patient.id}`, {
  method: "DELETE",
  headers: auth,
}); // works with an admin account
got
  ? ok("API -> Worker -> socket works")
  : fail(
      "the API did not reach the Worker. On Render check REALTIME_PROVIDER=worker, REALTIME_URL, REALTIME_BROADCAST_SECRET, and look for '[realtime] broadcast failed' in the logs",
    );

ws.close();
console.log(
  "\nAll 7 checks passed: the server side works. If the browser still says 'Hors ligne', the problem is on Vercel (see below).",
);
process.exit(0);
