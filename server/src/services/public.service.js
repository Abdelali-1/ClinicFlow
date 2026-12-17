import { withTransaction } from "../config/db.js";
import { AppError } from "../utils/AppErrors.js";
import { sendAppointmentEmail } from "../services/email.service.js";

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export async function createRequest({ patient, appointment }) {
  const result = await withTransaction(async (client) => {
    // 1. Serialize requests using the same phone number.
    await client.query("SELECT pg_advisory_xact_lock(72402, hashtext($1))", [
      patient.phone,
    ]);

    // 2. Detect a possible existing patient with a different CIN.
    const possibleDuplicate = await client.query(
      `
        SELECT id
        FROM patients
        WHERE deleted_at IS NULL
          AND phone = $1
          AND LOWER(TRIM(full_name)) = LOWER(TRIM($2))
          AND cin <> $3
        LIMIT 1
        FOR UPDATE
      `,
      [patient.phone, patient.fullName, patient.cin],
    );

    if (possibleDuplicate.rows.length > 0) {
      throw new AppError(
        409,
        "Une fiche patient similaire existe déjà. Veuillez contacter la clinique pour vérifier votre identité.",
      );
    }

    // 3. Create patient, or reuse existing patient with same CIN.
    const inserted = await client.query(
      `
        INSERT INTO patients (
          full_name,
          cin,
          phone,
          email,
          birth_date,
          address,
          sms_notifications_enabled
        )
        VALUES ($1, $2, $3, $4, $5, $6, true)
        ON CONFLICT (cin) WHERE deleted_at IS NULL
        DO NOTHING
        RETURNING id, email
      `,
      [
        patient.fullName,
        patient.cin,
        patient.phone,
        patient.email,
        patient.birthDate,
        patient.address,
      ],
    );

    let patientId;
    let patientEmail;
    let patientAddress;
    const notes = [appointment.notes];

    if (inserted.rows[0]) {
      patientId = inserted.rows[0].id;
      patientEmail = inserted.rows[0].email;
    } else {
      // Existing patient with the same CIN.
      const existing = await client.query(
        `
          SELECT id, email, birth_date
          FROM patients
          WHERE cin = $1
            AND deleted_at IS NULL
          FOR UPDATE
        `,
        [patient.cin],
      );

      if (!existing.rows[0]) {
        throw new AppError(409, "Veuillez réessayer.");
      }

      patientId = existing.rows[0].id;
      patientEmail = existing.rows[0].email;
      patientAddress = existing.rows[0].address;

      const newEmail = patient.email?.trim();
      const newAddress = patient?.address;

      if (!patientEmail && newEmail && isValidEmail(newEmail)) {
        const { rows } = await client.query(
          `
          UPDATE patients
          SET email = $1
          WHERE id = $2
            AND (email IS NULL OR TRIM(email) = '')
          RETURNING email
        `,
          [newEmail, patientId],
        );

        patientEmail = rows[0]?.email ?? patientEmail;
      }

      if (!patientAddress && newAddress) {
        const { rows } = await client.query(
          `
          UPDATE patients
          SET address = $1
          WHERE id = $2
            AND (address IS NULL OR TRIM(address) = '')
          RETURNING address
        `,
          [newAddress, patientId],
        );

        patientAddress = rows[0]?.address ?? patientAddress;
      }
      // Never overwrite existing patient information.
      const existingBirthDate = new Date(existing.rows[0].birth_date)
        .toISOString()
        .slice(0, 10);

      if (existingBirthDate !== patient.birthDate) {
        notes.push(
          "⚠ Date de naissance différente de la fiche : vérifier l’identité.",
        );
      }
    }

    // 4. Prevent duplicate appointment requests at the same date/time.
    const duplicate = await client.query(
      `
        SELECT id
        FROM appointments
        WHERE patient_id = $1
          AND appointment_date = $2
          AND status <> 'cancelled'
          AND deleted_at IS NULL
        LIMIT 1
      `,
      [patientId, appointment.appointmentDate],
    );

    if (duplicate.rows.length > 0) {
      return {
        status: "duplicate",
        appointmentId: null,
        email: null,
      };
    }

    // 5. Create pending online appointment.
    const created = await client.query(
      `
        INSERT INTO appointments (
          patient_id,
          appointment_date,
          status,
          reason,
          notes,
          created_by,
          source
        )
        VALUES ($1, $2, 'pending', $3, $4, NULL, 'online')
        RETURNING id
      `,
      [
        patientId,
        appointment.appointmentDate,
        appointment.reason,
        notes.filter(Boolean).join("\n") || null,
      ],
    );

    if (!created.rows[0]) {
      throw new AppError(500, "Échec de la création du rendez-vous.");
    }

    return {
      status: "created",
      appointmentId: created.rows[0].id,
      email: patientEmail,
    };
  });

  // 6. Send email after transaction commits.
  if (result.status === "created" && isValidEmail(result.email)) {
    try {
      await sendAppointmentEmail(result.appointmentId, "request_received");
    } catch (error) {
      console.error("[EMAIL] Request notification failed:", error);
    }
  }

  return {
    status: result.status,
    appointmentId: result.appointmentId,
  };
}
