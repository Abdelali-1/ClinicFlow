
import bcrypt from "bcrypt";
import { pool } from "../config/db.js";

const at = (dayOffset, hour, minute = 0) => {
  const date = new Date();

  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);

  return date.toISOString();
};

const users = [
  {
    fullName: "Admin Clinic",
    email: "admin@clinicflow.com",
    password: process.env.TEST_ADMIN_PASSWORD || "Admin123@#",
    role: "admin",
  },
  {
    fullName: "Ali Staff",
    email: "ali.staff@clinicflow.com",
    password: process.env.TEST_STAFF_PASSWORD || "Ali123@#",
    role: "staff",
  },
  {
    fullName: "Omar Staff",
    email: "omar.staff@clinicflow.com",
    password: process.env.TEST_STAFF_PASSWORD || "Ali123@#",
    role: "staff",
  },
];

const patients = [
  ["Youssef Alaoui", "AB123456", "0600000001", "1990-05-12", "Casablanca"],
  ["Fatima Zahra", "BE234567", "0600000002", "1985-11-03", "Rabat"],
  ["Karim Bennani", "CD345678", "0600000003", "2000-01-25", null],
  ["Salma Idrissi", "EF456789", "0600000004", "1978-07-30", "Marrakech"],
  ["Hamza Tazi", "GH567890", "0600000005", "1995-09-18", "Tanger"],
];

const appointments = [
  [0, 0, 9, 0, "confirmed", "Consultation", 1],
  [1, 0, 10, 30, "pending", "Check-up", 1],
  [2, 0, 14, 0, "confirmed", "Blood test", 2],
  [0, 1, 11, 0, "pending", "Follow-up", 2],
  [3, 1, 15, 30, "confirmed", "Vaccination", 1],
  [4, -1, 9, 30, "cancelled", "Dental pain", 2],
  [1, 2, 10, 0, "confirmed", "X-ray", 0],
  [2, -2, 16, 0, "confirmed", "Consultation", 1],
  [3, 0, 16, 30, "pending", "Headache", 2],
  [4, 3, 8, 30, "cancelled", "Check-up", 0],
];

async function run() {
  // Protect against accidentally truncating a development database.
  if (process.env.ALLOW_DB_RESET !== "true") {
    throw new Error(
      "Database reset blocked. Set ALLOW_DB_RESET=true only for the intended database.",
    );
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      "TRUNCATE appointments, patients, users CASCADE",
    );

    const userIds = [];

    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, 10);

      const result = await client.query(
        `INSERT INTO users (
          full_name,
          email,
          password_hash,
          role
        )
        VALUES ($1, LOWER($2), $3, $4)
        RETURNING id`,
        [
          user.fullName,
          user.email,
          passwordHash,
          user.role,
        ],
      );

      userIds.push(result.rows[0].id);
    }

    const patientIds = [];

    for (const patient of patients) {
      const result = await client.query(
        `INSERT INTO patients (
          full_name,
          cin,
          phone,
          birth_date,
          address
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id`,
        patient,
      );

      patientIds.push(result.rows[0].id);
    }

    for (const [
      patientIndex,
      day,
      hour,
      minute,
      status,
      reason,
      userIndex,
    ] of appointments) {
      await client.query(
        `INSERT INTO appointments (
          patient_id,
          appointment_date,
          status,
          reason,
          created_by
        )
        VALUES ($1, $2, $3, $4, $5)`,
        [
          patientIds[patientIndex],
          at(day, hour, minute),
          status,
          reason,
          userIds[userIndex],
        ],
      );
    }

    await client.query("COMMIT");

    console.log("Database seeded successfully.");
    console.log("Admin:", users[0].email);
    console.log("Staff:", users[1].email);
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Database seeding failed:", error);

    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
