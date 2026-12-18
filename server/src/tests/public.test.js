
import request from "supertest";
import app from "../app.js";
import { pool } from "../config/db.js";

const stamp = Date.now().toString().slice(-6);

const CINS = {
  basic: `P${stamp}01`,
  response: `P${stamp}02`,
  duplicate: `P${stamp}03`,
  honeypot: `P${stamp}04`,
  email: `P${stamp}05`,
  noEmail: `P${stamp}06`,
  emptyEmail: `P${stamp}07`,
  existingEmail: `P${stamp}08`,
  existingNoEmail: `P${stamp}09`,
  validation: `P${stamp}10`,
};

const ALL_CINS = Object.values(CINS);

function clinicDate(daysAhead = 5) {
  const date = new Date();

  date.setUTCHours(10, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysAhead);

  // Monday to Friday only.
  while ([0, 6].includes(date.getUTCDay())) {
    date.setUTCDate(date.getUTCDate() + 1);
  }

  return date.toISOString();
}

function patient(cin, overrides = {}) {
  const suffix = cin.slice(-4);

  return {
    fullName: "Patient Test",
    cin,
    phone: `061234${suffix}`,
    birthDate: "1990-01-01",
    ...overrides,
  };
}

function body(cin, overrides = {}) {
  return {
    patient: patient(cin),
    appointment: {
      appointmentDate: clinicDate(),
      reason: "Consultation",
    },
    ...overrides,
  };
}

const post = (data) =>
  request(app)
    .post("/api/public/appointment-requests")
    .send(data);

async function expectSuccess(res) {
  if (res.status !== 200) {
    console.error("PUBLIC REQUEST ERROR:", res.status, res.body);
  }

  expect(res.status).toBe(200);
  expect(res.body).toEqual({
    message: "Votre demande a bien été prise en compte.",
  });
}

afterAll(async () => {
  await pool.query(
    `
      DELETE FROM appointments
      WHERE patient_id IN (
        SELECT id
        FROM patients
        WHERE cin = ANY($1::text[])
      )
    `,
    [ALL_CINS],
  );

  await pool.query(
    "DELETE FROM patients WHERE cin = ANY($1::text[])",
    [ALL_CINS],
  );

  await pool.end();
});

describe("Public appointment request", () => {
  test("creates a patient and a pending online appointment", async () => {
    const res = await post(body(CINS.basic));

    await expectSuccess(res);

    const patientResult = await pool.query(
      "SELECT * FROM patients WHERE cin = $1",
      [CINS.basic],
    );

    expect(patientResult.rows).toHaveLength(1);

    const savedPatient = patientResult.rows[0];

    expect(savedPatient.full_name).toBe("Patient Test");
    expect(savedPatient.phone).toBe("+21261234" + CINS.basic.slice(-4));

    const appointmentResult = await pool.query(
      `
        SELECT status, source, created_by
        FROM appointments
        WHERE patient_id = $1
      `,
      [savedPatient.id],
    );

    expect(appointmentResult.rows).toHaveLength(1);

    expect(appointmentResult.rows[0]).toEqual({
      status: "pending",
      source: "online",
      created_by: null,
    });
  });

  test("response never reveals patient or appointment IDs", async () => {
    const res = await post(body(CINS.response));

    await expectSuccess(res);

    expect(JSON.stringify(res.body)).not.toMatch(
      /patientId|appointmentId|patient_id|appointment_id/i,
    );
  });

  test("same request twice creates only one appointment", async () => {
    const data = body(CINS.duplicate);

    const first = await post(data);
    const second = await post(data);

    await expectSuccess(first);
    await expectSuccess(second);

    const result = await pool.query(
      `
        SELECT COUNT(*)::int AS count
        FROM appointments a
        JOIN patients p ON p.id = a.patient_id
        WHERE p.cin = $1
      `,
      [CINS.duplicate],
    );

    expect(result.rows[0].count).toBe(1);
  });
});

describe("Public appointment request: honeypot", () => {
  test("returns generic success without saving patient data", async () => {
    const res = await post(
      body(CINS.honeypot, {
        website: "https://spam.example",
      }),
    );

    await expectSuccess(res);

    const result = await pool.query(
      "SELECT id FROM patients WHERE cin = $1",
      [CINS.honeypot],
    );

    expect(result.rows).toHaveLength(0);
  });
});

describe("Public appointment request: email", () => {
  test("saves a new patient's email in lowercase", async () => {
    const res = await post(
      body(CINS.email, {
        patient: patient(CINS.email, {
          email: "TEST@EXAMPLE.COM",
        }),
      }),
    );

    await expectSuccess(res);

    const result = await pool.query(
      "SELECT email FROM patients WHERE cin = $1",
      [CINS.email],
    );

    expect(result.rows[0].email).toBe("test@example.com");
  });

  test("accepts missing email and stores null", async () => {
    const res = await post(body(CINS.noEmail));

    await expectSuccess(res);

    const result = await pool.query(
      "SELECT email FROM patients WHERE cin = $1",
      [CINS.noEmail],
    );

    expect(result.rows[0].email).toBeNull();
  });

  test("accepts an empty email string and stores null", async () => {
    const res = await post(
      body(CINS.emptyEmail, {
        patient: patient(CINS.emptyEmail, {
          email: "",
        }),
      }),
    );

    await expectSuccess(res);

    const result = await pool.query(
      "SELECT email FROM patients WHERE cin = $1",
      [CINS.emptyEmail],
    );

    expect(result.rows[0].email).toBeNull();
  });

  test("never overwrites an existing patient's email", async () => {
    const first = await post(
      body(CINS.existingEmail, {
        patient: patient(CINS.existingEmail, {
          email: "original@example.com",
        }),
      }),
    );

    await expectSuccess(first);

    const second = await post(
      body(CINS.existingEmail, {
        patient: patient(CINS.existingEmail, {
          email: "changed@example.com",
        }),
        appointment: {
          appointmentDate: clinicDate(6),
          reason: "Consultation",
        },
      }),
    );

    await expectSuccess(second);

    const result = await pool.query(
      "SELECT email FROM patients WHERE cin = $1",
      [CINS.existingEmail],
    );

    expect(result.rows[0].email).toBe("original@example.com");
  });

    test("adds an email to an existing patient without one", async () => {
    // First request: create patient without email.
    const first = await post(body(CINS.existingNoEmail));

    await expectSuccess(first);

    // Second request: same CIN, now providing an email.
    const second = await post(
      body(CINS.existingNoEmail, {
        patient: patient(CINS.existingNoEmail, {
          email: "new@example.com",
        }),
        appointment: {
          appointmentDate: clinicDate(6),
          reason: "Consultation",
        },
      }),
    );

    await expectSuccess(second);

    // Verify email was added to the existing patient.
    const result = await pool.query(
      "SELECT email FROM patients WHERE cin = $1",
      [CINS.existingNoEmail],
    );

    expect(result.rows[0].email).toBe("new@example.com");
  });

  test.each([
    "not-an-email",
    "a@b",
    "@example.com",
    `${"x".repeat(250)}@example.com`,
  ])("rejects invalid email: %s", async (email) => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, { email }),
      }),
    );

    expect(res.status).toBe(400);
  });
});

describe("Public appointment request: validation and security", () => {
  test("cannot set appointment status", async () => {
    const data = body(CINS.validation);
    data.appointment.status = "confirmed";

    const res = await post(data);

    expect(res.status).toBe(400);
  });

  test("cannot set createdBy or source", async () => {
    const data = body(CINS.validation);

    data.appointment.createdBy = 1;
    data.appointment.source = "online";

    const res = await post(data);

    expect(res.status).toBe(400);
  });

  test("rejects unknown top-level fields", async () => {
    const res = await post({
      ...body(CINS.validation),
      admin: true,
    });

    expect(res.status).toBe(400);
  });

  test("rejects script in patient name", async () => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, {
          fullName: "<script>alert(1)</script>",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("rejects SQL injection in CIN", async () => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, {
          cin: "' OR 1=1 --",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("rejects invalid Moroccan phone", async () => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, {
          phone: "123456",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("rejects future birth date", async () => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, {
          birthDate: "2090-01-01",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("rejects impossible birth date", async () => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, {
          birthDate: "1990-02-31",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("rejects invalid birth date format", async () => {
    const res = await post(
      body(CINS.validation, {
        patient: patient(CINS.validation, {
          birthDate: "01-01-1990",
        }),
      }),
    );

    expect(res.status).toBe(400);
  });

  test("rejects past appointment date", async () => {
    const data = body(CINS.validation);

    data.appointment.appointmentDate =
      "2020-01-01T10:00:00.000Z";

    const res = await post(data);

    expect(res.status).toBe(400);
  });

  test("rejects appointment less than one hour ahead", async () => {
    const data = body(CINS.validation);

    data.appointment.appointmentDate =
      new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const res = await post(data);

    expect(res.status).toBe(400);
  });

  test("rejects appointment more than 90 days ahead", async () => {
    const data = body(CINS.validation);

    data.appointment.appointmentDate =
      new Date(Date.now() + 91 * 86400000).toISOString();

    const res = await post(data);

    expect(res.status).toBe(400);
  });

  test("rejects malformed JSON", async () => {
    const res = await request(app)
      .post("/api/public/appointment-requests")
      .set("Content-Type", "application/json")
      .send('{"patient":');

    expect(res.status).toBe(400);
  });

  test("rejects unknown origin", async () => {
    const res = await request(app)
      .post("/api/public/appointment-requests")
      .set("Origin", "https://unknown.example")
      .send(body(CINS.validation));

    expect([400, 403]).toContain(res.status);
  });
});

