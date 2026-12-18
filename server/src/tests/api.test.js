
import request from "supertest";
import app from "../app.js";
import { pool } from "../config/db.js";

const USERS = {
  admin: {
    email: "admin@clinicflow.com",
    password: process.env.TEST_ADMIN_PASSWORD || "Admin123@#",
  },
  staff: {
    email: "ali.staff@clinicflow.com",
    password: process.env.TEST_STAFF_PASSWORD || "Ali123@#",
  },
};

let adminToken;
let staffToken;
let patientId;

const createdPatientIds = new Set();

const asAdmin = () => ({
  Authorization: `Bearer ${adminToken}`,
});

const asStaff = () => ({
  Authorization: `Bearer ${staffToken}`,
});

// Generate an appointment date within the next 90 days.
// UTC is used to avoid depending on the machine's local timezone.
const futureAt = (dayOffset = 10, hour = 10, minute = 0) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + dayOffset);
  date.setUTCHours(hour, minute, 0, 0);
  return date.toISOString();
};

const login = async ({ email, password }) => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password });

  if (res.status !== 200 || !res.body.token) {
    throw new Error(
      `Login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`,
    );
  }

  return res.body.token;
};


const createPatient = async (overrides = {}) => {
  const unique = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  const suffix = unique.slice(-8);

  const res = await request(app)
    .post("/api/patients")
    .set(asStaff())
    .send({
      fullName: "Test Patient",
      cin: `T${suffix}`,
      phone: `06${suffix}`,
      birthDate: "1990-01-01",
      ...overrides,
    });

  if (res.status !== 201) {
    throw new Error(
      `Patient creation failed: ${res.status} ${JSON.stringify(res.body)}`,
    );
  }

  const patient = res.body.patient;
  createdPatientIds.add(patient.id);

  return patient;
};


const createAppointment = (
  pid,
  appointmentDate,
  status = "pending",
) =>
  request(app)
    .post("/api/appointments")
    .set(asStaff())
    .send({
      patientId: pid,
      appointmentDate,
      status,
      reason: "Test consultation",
    });

const changeStatus = (id, status) =>
  request(app)
    .patch(`/api/appointments/${id}/status`)
    .set(asStaff())
    .send({ status });

const cleanupPatient = async (id) => {
  if (!id) return;

  try {
    const list = await request(app)
      .get(`/api/appointments?patientId=${id}`)
      .set(asAdmin());

    for (const appointment of list.body.items || []) {
      if (appointment.status === "confirmed") {
        await request(app)
          .patch(`/api/appointments/${appointment.id}/status`)
          .set(asAdmin())
          .send({ status: "cancelled" });
      }
    }

    await request(app)
      .delete(`/api/patients/${id}`)
      .set(asAdmin());
  } catch (error) {
    console.error(`Cleanup failed for patient ${id}:`, error.message);
  }
};

beforeAll(async () => {
  adminToken = await login(USERS.admin);
  staffToken = await login(USERS.staff);

  const patient = await createPatient({
    fullName: "Main Test Patient",
  });

  patientId = patient.id;
});

afterAll(async () => {
  for (const id of createdPatientIds) {
    await cleanupPatient(id);
  }

  await pool.end();
});

/* ------------------------------------------------------------------ */
/* AUTH */
/* ------------------------------------------------------------------ */

describe("Auth", () => {
  test("admin login returns a token", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send(USERS.admin);

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test("staff login returns a token", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send(USERS.staff);

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test("wrong password returns 401", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: USERS.admin.email,
        password: "WrongPassword123!",
      });

    expect(res.status).toBe(401);
  });

  test("invalid login body returns 400", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "not-an-email" });

    expect(res.status).toBe(400);
  });

  test("protected route without token returns 401", async () => {
    const res = await request(app).get("/api/patients");

    expect(res.status).toBe(401);
  });
});

/* ------------------------------------------------------------------ */
/* PATIENTS */
/* ------------------------------------------------------------------ */

describe("Patients", () => {
  test("duplicate CIN returns 409", async () => {
    const res = await request(app)
      .post("/api/patients")
      .set(asStaff())
      .send({
        fullName: "Duplicate Patient",
        cin: (await getPatientCIN(patientId)),
        phone: "0600000000",
        birthDate: "1990-01-01",
      });

    expect(res.status).toBe(409);
  });

  test("unknown patient ID returns 404", async () => {
    const res = await request(app)
      .get("/api/patients/00000000-0000-0000-0000-000000000000")
      .set(asStaff());

    expect(res.status).toBe(404);
  });

  test("search by CIN returns the patient", async () => {
    const patient = await createPatient();

    const res = await request(app)
      .get(`/api/patients?search=${encodeURIComponent(patient.cin)}`)
      .set(asStaff());

    expect(res.status).toBe(200);
    expect(res.body.items.some((item) => item.id === patient.id)).toBe(true);
  });

  test("staff cannot delete a patient", async () => {
    const res = await request(app)
      .delete(`/api/patients/${patientId}`)
      .set(asStaff());

    expect(res.status).toBe(403);
  });
});

/* ------------------------------------------------------------------ */
/* APPOINTMENTS: SAME PATIENT, SAME CASABLANCA DAY */
/* ------------------------------------------------------------------ */

describe("Appointments: same patient daily rule", () => {
  test("same patient cannot have two confirmed appointments on the same day", async () => {
    const patient = await createPatient();
    const date = futureAt(10, 9, 0);

    const first = await createAppointment(patient.id, date, "confirmed");
    expect(first.status).toBe(201);

    const second = await createAppointment(
      patient.id,
      futureAt(10, 14, 0),
      "confirmed",
    );

    expect(second.status).toBe(409);
  });

  test("pending appointment is allowed, but confirming it on an already confirmed day returns 409", async () => {
    const patient = await createPatient();

    const first = await createAppointment(
      patient.id,
      futureAt(11, 9, 0),
      "confirmed",
    );

    expect(first.status).toBe(201);

    const second = await createAppointment(
      patient.id,
      futureAt(11, 14, 0),
      "pending",
    );

    expect(second.status).toBe(201);

    const result = await changeStatus(
      second.body.appointment.id,
      "confirmed",
    );

    expect(result.status).toBe(409);
  });

  test("same patient can have a confirmed appointment on another day", async () => {
    const patient = await createPatient();

    const first = await createAppointment(
      patient.id,
      futureAt(12, 9, 0),
      "confirmed",
    );

    const second = await createAppointment(
      patient.id,
      futureAt(13, 9, 0),
      "confirmed",
    );

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
  });
});

/* ------------------------------------------------------------------ */
/* APPOINTMENTS: DIFFERENT PATIENTS, 30 MINUTE RULE */
/* ------------------------------------------------------------------ */

describe("Appointments: 30-minute rule for different patients", () => {
  test("different patients 29 minutes apart cannot both be confirmed", async () => {
    const firstPatient = await createPatient();
    const secondPatient = await createPatient();

    const first = await createAppointment(
      firstPatient.id,
      futureAt(14, 9, 0),
      "confirmed",
    );

    expect(first.status).toBe(201);

    const second = await createAppointment(
      secondPatient.id,
      futureAt(14, 9, 29),
      "confirmed",
    );

    expect(second.status).toBe(409);
  });

  test("different patients exactly 30 minutes apart are allowed", async () => {
    const firstPatient = await createPatient();
    const secondPatient = await createPatient();

    const first = await createAppointment(
      firstPatient.id,
      futureAt(15, 10, 0),
      "confirmed",
    );

    expect(first.status).toBe(201);

    const second = await createAppointment(
      secondPatient.id,
      futureAt(15, 10, 30),
      "confirmed",
    );

    expect(second.status).toBe(201);
  });

  test("pending appointment can be created inside the 30-minute interval, but confirmation is rejected", async () => {
    const firstPatient = await createPatient();
    const secondPatient = await createPatient();

    const first = await createAppointment(
      firstPatient.id,
      futureAt(16, 11, 0),
      "confirmed",
    );

    expect(first.status).toBe(201);

    const second = await createAppointment(
      secondPatient.id,
      futureAt(16, 11, 20),
      "pending",
    );

    expect(second.status).toBe(201);

    const result = await changeStatus(
      second.body.appointment.id,
      "confirmed",
    );

    expect(result.status).toBe(409);
  });
});


/* ------------------------------------------------------------------ */
/* APPOINTMENT STATUS */
/* ------------------------------------------------------------------ */

describe("Appointment status transitions", () => {
  test("pending can be confirmed", async () => {
    const patient = await createPatient();

    const created = await createAppointment(
      patient.id,
      futureAt(17, 9, 0),
      "pending",
    );

    expect(created.status).toBe(201);

    const result = await changeStatus(
      created.body.appointment.id,
      "confirmed",
    );

    expect(result.status).toBe(200);
    expect(result.body.appointment.status).toBe("confirmed");
  });

  test("pending can be cancelled", async () => {
    const patient = await createPatient();

    const created = await createAppointment(
      patient.id,
      futureAt(18, 9, 0),
      "pending",
    );

    const result = await changeStatus(
      created.body.appointment.id,
      "cancelled",
    );

    expect(result.status).toBe(200);
    expect(result.body.appointment.status).toBe("cancelled");
  });

  test("cancelled appointment cannot return to confirmed", async () => {
    const patient = await createPatient();

    const created = await createAppointment(
      patient.id,
      futureAt(19, 9, 0),
      "pending",
    );

    await changeStatus(created.body.appointment.id, "cancelled");

    const result = await changeStatus(
      created.body.appointment.id,
      "confirmed",
    );

    expect(result.status).toBe(409);
  });

  test("cancelled appointment cannot return to pending", async () => {
    const patient = await createPatient();

    const created = await createAppointment(
      patient.id,
      futureAt(20, 9, 0),
      "pending",
    );

    await changeStatus(created.body.appointment.id, "cancelled");

    const result = await changeStatus(
      created.body.appointment.id,
      "pending",
    );

    expect(result.status).toBe(409);
  });

  test("invalid status returns 400", async () => {
    const patient = await createPatient();

    const created = await createAppointment(
      patient.id,
      futureAt(21, 9, 0),
      "pending",
    );

    const result = await changeStatus(
      created.body.appointment.id,
      "invalid",
    );

    expect(result.status).toBe(400);
  });

  test("unknown appointment ID returns 404", async () => {
    const result = await changeStatus(
      "00000000-0000-0000-0000-000000000000",
      "confirmed",
    );

    expect(result.status).toBe(404);
  });
});

describe('Dashboard charts', () => {
  test('charts need a token', async () => {
    expect((await request(app).get('/api/dashboard/charts')).status).toBe(401);
  });

  test('charts have the expected shape', async () => {
    const res = await request(app).get('/api/dashboard/charts').set(asStaff());
    expect(res.status).toBe(200);
    expect(res.body.daily).toHaveLength(14);
    expect(res.body.patientsPerMonth).toHaveLength(6);
    for (const k of ['pending', 'confirmed', 'cancelled']) expect(typeof res.body.byStatus[k]).toBe('number');
    for (const k of ['online', 'staff']) expect(typeof res.body.bySource[k]).toBe('number');
    expect(typeof res.body.pendingOnline).toBe('number');
  });

  test('charts contain no personal data', async () => {
    const res = await request(app).get('/api/dashboard/charts').set(asStaff());
    expect(JSON.stringify(res.body)).not.toMatch(/phone|email|cin|fullName/i);
  });
});
/* ------------------------------------------------------------------ */
/* PATIENT SOFT DELETE */
/* ------------------------------------------------------------------ */

describe("Patients: soft delete", () => {
  test("patient with confirmed appointment cannot be deleted", async () => {
    const patient = await createPatient();

    const appointment = await createAppointment(
      patient.id,
      futureAt(22, 9, 0),
      "confirmed",
    );

    expect(appointment.status).toBe(201);

    const del = await request(app)
      .delete(`/api/patients/${patient.id}`)
      .set(asAdmin());

    expect(del.status).toBe(409);

    const get = await request(app)
      .get(`/api/patients/${patient.id}`)
      .set(asStaff());

    expect(get.status).toBe(200);
  });

  test("patient without confirmed appointment can be deleted", async () => {
    const patient = await createPatient();

    await createAppointment(
      patient.id,
      futureAt(23, 9, 0),
      "pending",
    );

    const del = await request(app)
      .delete(`/api/patients/${patient.id}`)
      .set(asAdmin());

    expect(del.status).toBe(204);

    const get = await request(app)
      .get(`/api/patients/${patient.id}`)
      .set(asStaff());

    expect(get.status).toBe(404);
  });

  test("appointments of a deleted patient are hidden", async () => {
    const patient = await createPatient();

    await createAppointment(
      patient.id,
      futureAt(24, 9, 0),
      "pending",
    );

    const del = await request(app)
      .delete(`/api/patients/${patient.id}`)
      .set(asAdmin());

    expect(del.status).toBe(204);

    const result = await request(app)
      .get(`/api/appointments?patientId=${patient.id}`)
      .set(asStaff());

    expect(result.status).toBe(200);
    expect(result.body.items).toHaveLength(0);
  });

  test("deleting twice returns 404", async () => {
    const patient = await createPatient();

    const first = await request(app)
      .delete(`/api/patients/${patient.id}`)
      .set(asAdmin());

    expect(first.status).toBe(204);

    const second = await request(app)
      .delete(`/api/patients/${patient.id}`)
      .set(asAdmin());

    expect(second.status).toBe(404);
  });

  test("CIN of deleted patient can be reused", async () => {
    const patient = await createPatient();

    const del = await request(app)
      .delete(`/api/patients/${patient.id}`)
      .set(asAdmin());

    expect(del.status).toBe(204);

    const result = await request(app)
      .post("/api/patients")
      .set(asStaff())
      .send({
        fullName: "Reused CIN Patient",
        cin: patient.cin,
        phone: "0600000000",
        birthDate: "1990-01-01",
      });

    expect(result.status).toBe(201);

    createdPatientIds.add(result.body.patient.id);
  });
  
});

// Retrieve the CIN of an existing patient for the duplicate-CIN test.
async function getPatientCIN(id) {
  const res = await request(app)
    .get(`/api/patients/${id}`)
    .set(asStaff());

  if (res.status !== 200) {
    throw new Error(`Could not retrieve test patient ${id}`);
  }

  return res.body.patient.cin;
}
