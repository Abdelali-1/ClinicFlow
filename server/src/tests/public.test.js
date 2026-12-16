import request from "supertest";
import app from "../app.js";
import { pool } from "../config/db.js";

const stamp = Date.now().toString().slice(-7);
const cin = "P" + stamp + "1";
const emailCin = "P" + stamp + "2";
const keepCin = "P" + stamp + "3";
const honeypotCin = "H" + stamp + "9";

const ALL_CINS = [cin, emailCin, keepCin, honeypotCin];

const daysAhead = (days, hour = 10) => {
  const d = new Date(Date.now() + days * 864e5);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
};

const future = () => daysAhead(5);

const patient = (over = {}) => ({
  fullName: "Test Public",
  cin,
  phone: "0612345678",
  birthDate: "1990-01-01",
  ...over,
});

const body = (over = {}) => ({
  patient: patient(),
  appointment: {
    appointmentDate: future(),
    reason: "Consultation",
  },
  ...over,
});

const post = (b) =>
  request(app).post("/api/public/appointment-requests").send(b);

afterAll(async () => {
  await pool.query(
    `DELETE FROM appointments
     WHERE patient_id IN (
       SELECT id FROM patients WHERE cin = ANY($1)
     )`,
    [ALL_CINS],
  );

  await pool.query("DELETE FROM patients WHERE cin = ANY($1)", [ALL_CINS]);

  await pool.end();
});

describe("Public appointment request", () => {
  test("creates the patient AND a pending online appointment, in separate tables", async () => {
    const res = await post(body());

    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(["message"]);

    const p = await pool.query(
      "SELECT id, phone FROM patients WHERE cin = $1",
      [cin],
    );

    expect(p.rows).toHaveLength(1);
    expect(p.rows[0].phone).toBe("+212612345678");

    const a = await pool.query(
      `SELECT status, source, created_by
       FROM appointments
       WHERE patient_id = $1`,
      [p.rows[0].id],
    );

    expect(a.rows).toEqual([
      {
        status: "pending",
        source: "online",
        created_by: null,
      },
    ]);
  });

  test("the answer never reveals IDs or whether the CIN exists", async () => {
    const res = await post(body());

    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(["message"]);
    expect(res.body.message).toBe("Votre demande a bien été prise en compte.");
  });

  test("same request twice -> still one appointment", async () => {
    const b = body();

    const first = await post(b);
    const second = await post(b);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.body).toEqual(second.body);

    const r = await pool.query(
      `SELECT COUNT(*)::int AS n
       FROM appointments a
       JOIN patients p ON p.id = a.patient_id
       WHERE p.cin = $1
         AND a.appointment_date = $2`,
      [cin, b.appointment.appointmentDate],
    );

    expect(r.rows[0].n).toBe(1);
  });
});

describe("Public appointment request: honeypot", () => {
  test("honeypot request returns generic success without saving data", async () => {
    const res = await post(
      body({
        patient: patient({ cin: honeypotCin }),
        website: "http://spam.example",
      }),
    );

    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(["message"]);

    const result = await pool.query("SELECT id FROM patients WHERE cin = $1", [
      honeypotCin,
    ]);

    expect(result.rows).toHaveLength(0);
  });
});

describe("Public appointment request: email", () => {
  test("email of a NEW patient is saved in lowercase", async () => {
    const res = await post(
      body({
        patient: patient({
          cin: emailCin,
          email: "Visitor@Example.COM",
        }),
      }),
    );

    expect(res.status).toBe(200);

    const r = await pool.query("SELECT email FROM patients WHERE cin = $1", [
      emailCin,
    ]);

    expect(r.rows[0].email).toBe("visitor@example.com");
  });

  test("no email is accepted and stored as null", async () => {
    const res = await post(
      body({
        patient: patient({ cin: keepCin }),
      }),
    );

    expect(res.status).toBe(200);

    const r = await pool.query("SELECT email FROM patients WHERE cin = $1", [
      keepCin,
    ]);

    expect(r.rows[0].email).toBeNull();
  });

  test("empty email string is accepted", async () => {
    const res = await post(
      body({
        patient: patient({ email: "" }),
      }),
    );

    expect(res.status).toBe(200);
  });

  test("email of an EXISTING patient is never overwritten by the public form", async () => {
    const res = await post(
      body({
        patient: patient({
          cin: emailCin,
          email: "attacker@example.com",
        }),
        appointment: {
          appointmentDate: daysAhead(6),
          reason: "Consultation",
        },
      }),
    );

    expect(res.status).toBe(200);

    const r = await pool.query("SELECT email FROM patients WHERE cin = $1", [
      emailCin,
    ]);

    expect(r.rows[0].email).toBe("visitor@example.com");
  });

  test("email is not added to an existing patient that has none", async () => {
    const res = await post(
      body({
        patient: patient({
          cin: keepCin,
          email: "attacker@example.com",
        }),
        appointment: {
          appointmentDate: daysAhead(7),
          reason: "Consultation",
        },
      }),
    );

    expect(res.status).toBe(200);

    const r = await pool.query("SELECT email FROM patients WHERE cin = $1", [
      keepCin,
    ]);

    expect(r.rows[0].email).toBeNull();
  });

  test.each([
    "not-an-email",
    "a@b",
    "@example.com",
    "x".repeat(250) + "@example.com",
  ])("invalid email %s -> 400", async (email) => {
    const res = await post(
      body({
        patient: patient({ email }),
      }),
    );

    expect(res.status).toBe(400);
  });
});

describe("Public appointment request: validation and security", () => {
  test("cannot set the status -> 400", async () => {
    const res = await post(
      body({
        appointment: {
          appointmentDate: future(),
          reason: "Test",
          status: "confirmed",
        },
      }),
    );

    expect(res.status).toBe(400);
  });

  test("cannot set createdBy or source -> 400", async () => {
    const res = await post(
      body({
        appointment: {
          appointmentDate: future(),
          reason: "Test",
          createdBy: "00000000-0000-0000-0000-000000000000",
          source: "staff",
        },
      }),
    );

    expect(res.status).toBe(400);
  });

  test("unknown top-level field is rejected -> 400", async () => {
    const res = await post(
      body({
        unexpected: "invalid",
      }),
    );

    expect(res.status).toBe(400);
  });

  test("script in the name -> 400", async () => {
    const res = await post(
      body({
        patient: patient({
          fullName: "<script>alert(1)</script>",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("SQL injection in the CIN -> 400", async () => {
    const res = await post(
      body({
        patient: patient({
          cin: "x' OR 1=1; --",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("invalid Moroccan phone -> 400", async () => {
    const res = await post(
      body({
        patient: patient({
          phone: "12345",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test.each([
    ["future", "2999-01-01"],
    ["impossible date", "2021-02-31"],
    ["bad format", "12/05/1990"],
  ])("birth date %s -> 400", async (_name, birthDate) => {
    const res = await post(
      body({
        patient: patient({ birthDate }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("past date -> 400", async () => {
    const res = await post(
      body({
        appointment: {
          appointmentDate: "2020-01-01T10:00:00.000Z",
          reason: "Test",
        },
      }),
    );

    expect(res.status).toBe(400);
  });

  test("less than 1 hour ahead -> 400", async () => {
    const soon = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    const res = await post(
      body({
        appointment: {
          appointmentDate: soon,
          reason: "Test",
        },
      }),
    );

    expect(res.status).toBe(400);
  });

  // Requires the one-month limit in public.validator.js.
  test("more than 90 days ahead -> 400", async () => {
    const res = await post(
      body({
        appointment: {
          appointmentDate: daysAhead(91),
          reason: "Test",
        },
      }),
    );

    expect(res.status).toBe(400);
  });

  test("malformed JSON -> 400", async () => {
    const res = await request(app)
      .post("/api/public/appointment-requests")
      .set("Content-Type", "application/json")
      .send('{"patient": ');

    expect(res.status).toBe(400);
  });

  test("unknown origin -> 403", async () => {
    const res = await request(app)
      .post("/api/public/appointment-requests")
      .set("Origin", "http://evil.example")
      .send(body());

    expect(res.status).toBe(403);
  });
});
