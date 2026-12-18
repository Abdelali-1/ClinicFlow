import { query, withTransaction } from "../config/db.js";
import { AppError } from "../utils/AppErrors.js";
import { sendAppointmentEmail } from "./email.service.js";
import { emitToStaff } from '../realtime/index.js';
// --------------------------------------------------
// Shared SELECT
// --------------------------------------------------

const SELECT = `
  SELECT
    a.id,
    a.patient_id AS "patientId",
    p.full_name AS "patientName",
    a.appointment_date AS "appointmentDate",
    a.status,
    a.reason,
    a.notes,
    a.created_by AS "createdBy",
    a.created_at AS "createdAt",
    a.source,

    EXISTS (
      SELECT 1
      FROM appointments confirmed
      WHERE confirmed.patient_id = a.patient_id
        AND confirmed.status = 'confirmed'
        AND confirmed.deleted_at IS NULL
        AND (
          confirmed.appointment_date AT TIME ZONE 'Africa/Casablanca'
        )::date = (
          a.appointment_date AT TIME ZONE 'Africa/Casablanca'
        )::date
    ) AS "hasConfirmedSameDay"

  FROM appointments a
  JOIN patients p ON p.id = a.patient_id
`;
// --------------------------------------------------
// Get appointment by ID
// --------------------------------------------------

export async function getById(id) {
  const { rows } = await query(
    `${SELECT}
     WHERE a.id = $1
       AND a.deleted_at IS NULL`,
    [id],
  );

  if (!rows[0]) {
    throw new AppError(404, "Rendez-vous introuvable.");
  }

  return rows[0];
}

// --------------------------------------------------
// Create appointment
// --------------------------------------------------


export async function create(d, userId) {
  const date = d.appointmentDate.toISOString();

  const appointmentId = await withTransaction(async (client) => {
    await lockPatient(client, d.patientId);

    if (d.status === "confirmed") {
      await assertNoConflit(client, d.patientId, date);
    }

    const { rows } = await client.query(
      `
        INSERT INTO appointments (
          patient_id,
          appointment_date,
          status,
          reason,
          notes,
          created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
      `,
      [
        d.patientId,
        date,
        d.status,
        d.reason,
        d.notes ?? null,
        userId,
      ],
    );

    if (!rows[0]) {
      throw new AppError(
        500,
        "Échec de la création du rendez-vous.",
      );
    }

    const id = rows[0].id;

    // If created as confirmed, cancel other pending
    // appointments for this patient on the same Casablanca day.
    if (d.status === "confirmed") {
      await client.query(
        `
          UPDATE appointments
          SET
            status = 'cancelled',
            updated_at = NOW()
          WHERE patient_id = $1
            AND id <> $2
            AND status = 'pending'
            AND deleted_at IS NULL
            AND (
              appointment_date AT TIME ZONE 'Africa/Casablanca'
            )::date = (
              $3::timestamptz AT TIME ZONE 'Africa/Casablanca'
            )::date
        `,
        [d.patientId, id, date],
      );
    }

    return id;
  });

  return getById(appointmentId);
  emitToStaff('appointment:created', { id, source: 'staff' });
}


// --------------------------------------------------
// List appointments
// --------------------------------------------------

export async function list({ date, status, patientId }) {
  const conditions = ["a.deleted_at IS NULL"];
  const params = [];

  if (date) {
    params.push(date);

    conditions.push(`
      a.appointment_date >= $${params.length}::date
      AND a.appointment_date < ($${params.length}::date + 1)
    `);
  }

  if (status) {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }

  if (patientId) {
    params.push(patientId);
    conditions.push(`a.patient_id = $${params.length}`);
  }

  const { rows } = await query(
    `
      ${SELECT}
      WHERE ${conditions.join(" AND ")}
      ORDER BY a.appointment_date ASC
      LIMIT 500
    `,
    params,
  );

  return rows;
}

// --------------------------------------------------
// Update appointment status
// --------------------------------------------------

export async function updateStatus(id, status) {
  const validStatuses = ["pending", "confirmed", "cancelled"];

  if (!validStatuses.includes(status)) {
    throw new AppError(400, "Statut invalide.");
  }

  const result = await withTransaction(async (client) => {
    // Lock appointment.
    const { rows } = await client.query(
      `
        SELECT
          patient_id,
          appointment_date,
          status
        FROM appointments
        WHERE id = $1
          AND deleted_at IS NULL
        FOR UPDATE
      `,
      [id],
    );

    if (!rows[0]) {
      throw new AppError(404, "Rendez-vous introuvable.");
    }

    const { patient_id, appointment_date, status: previousStatus } = rows[0];
    // A cancelled appointment is final and cannot be reactivated.
    if (previousStatus === "cancelled" && status !== "cancelled") {
      throw new AppError(
        409,
        "Impossible de réactiver un rendez-vous annulé. Veuillez créer un nouveau rendez-vous.",
      );
    }
    // Prevent changing the status of past appointments.
    if (new Date(appointment_date).getTime() <= Date.now()) {
      throw new AppError(
        409,
        "Impossible de modifier le statut d'un rendez-vous passé.",
      );
    }

    await lockPatient(client, patient_id);

    // Confirm appointment.
    if (status === "confirmed" && previousStatus !== "confirmed") {
      // Check scheduling conflicts.
      await assertNoConflit(client, patient_id, appointment_date, id);

      // Cancel other pending appointments for this patient
      // on the same Moroccan calendar day.
      await client.query(
        `
          UPDATE appointments
          SET
            status = 'cancelled',
            updated_at = NOW()
          WHERE patient_id = $1
            AND id <> $2
            AND status = 'pending'
            AND deleted_at IS NULL
            AND (
              appointment_date AT TIME ZONE 'Africa/Casablanca'
            )::date = (
              $3::timestamptz AT TIME ZONE 'Africa/Casablanca'
            )::date
        `,
        [patient_id, id, appointment_date],
      );
    }

    // Update selected appointment.
    const { rows: updatedRows } = await client.query(
      `
        UPDATE appointments
        SET
          status = $1,
          updated_at = NOW()
        WHERE id = $2
          AND deleted_at IS NULL
        RETURNING id, status, updated_at
      `,
      [status, id],
    );

    if (!updatedRows[0]) {
      throw new AppError(500, "Échec de la modification du statut.");
    }

    return {
      appointment: updatedRows[0],
      shouldNotify:
        previousStatus !== status &&
        ["confirmed", "cancelled"].includes(status),
      notificationType:
        status === "confirmed" ? "confirmation" : "cancellation",
    };
  });

  // Send notification after successful transaction.
  if (result.shouldNotify) {
    sendAppointmentEmail(id, result.notificationType).catch((error) => {
      console.error("[EMAIL] Appointment notification failed:", error.message);
    });
  emitToStaff('appointment:status', { id, status }); 
  }
   
  return result.appointment;  
  
}

// --------------------------------------------------
// Check appointment conflicts
// --------------------------------------------------

async function assertNoConflit(client, patientId, date, excludeId = null) {
  // Prevent concurrent confirmation conflicts.
  await client.query("SELECT pg_advisory_xact_lock(72401, 1)");

  const { rows } = await client.query(
    `
      SELECT
        a.id,
        CASE
          WHEN (
            a.patient_id = $1
            OR (
              LOWER(TRIM(existing_patient.full_name)) =
              LOWER(TRIM(current_patient.full_name))
              AND existing_patient.phone = current_patient.phone
            )
          )
          THEN 'same_patient'
          ELSE 'different_patient'
        END AS conflict_type

      FROM appointments a

      JOIN patients current_patient
        ON current_patient.id = $1

      JOIN patients existing_patient
        ON existing_patient.id = a.patient_id

      WHERE a.status = 'confirmed'
        AND a.deleted_at IS NULL
        AND existing_patient.deleted_at IS NULL
        AND ($3::uuid IS NULL OR a.id <> $3::uuid)

        AND (
          (
            -- Same patient: one confirmed appointment per day.
            (
              a.patient_id = $1
              OR (
                LOWER(TRIM(existing_patient.full_name)) =
                LOWER(TRIM(current_patient.full_name))
                AND existing_patient.phone = current_patient.phone
              )
            )

            AND (
              a.appointment_date
                AT TIME ZONE 'Africa/Casablanca'
            )::date = (
              $2::timestamptz
                AT TIME ZONE 'Africa/Casablanca'
            )::date
          )

          OR

          (
            -- Different patients: minimum 30-minute separation.
            a.patient_id <> $1

            AND NOT (
              LOWER(TRIM(existing_patient.full_name)) =
              LOWER(TRIM(current_patient.full_name))
              AND existing_patient.phone = current_patient.phone
            )

            AND a.appointment_date >
                $2::timestamptz - INTERVAL '30 minutes'

            AND a.appointment_date <
                $2::timestamptz + INTERVAL '30 minutes'
          )
        )

      LIMIT 1
    `,
    [patientId, date, excludeId],
  );

  if (rows.length > 0) {
    const samePatient = rows[0].conflict_type === "same_patient";

    throw new AppError(
      409,
      samePatient
        ? "Impossible de confirmer : ce patient possède déjà un rendez-vous confirmé le même jour."
        : "Impossible de confirmer : un autre patient possède un rendez-vous confirmé à moins de 30 minutes.",
    );
  }
}

// --------------------------------------------------
// Lock patient
// --------------------------------------------------

async function lockPatient(client, patientId) {
  const { rows } = await client.query(
    `
      SELECT id
      FROM patients
      WHERE id = $1
        AND deleted_at IS NULL
      FOR UPDATE
    `,
    [patientId],
  );

  if (!rows[0]) {
    throw new AppError(404, "Patient introuvable.");
  }
}
