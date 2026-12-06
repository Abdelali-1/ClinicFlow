import { withTransaction } from "../config/db.js";
import { AppError } from "../utils/AppErrors.js";

export async function createRequest({ patient, appointment }) {
  await withTransaction(async (client) => {
    // 1) PATIENT -> table patients (created only if the CIN is new)
    const ins = await client.query(
      `INSERT INTO patients(full_name, cin, phone, birth_date, address)
       VALUES($1,$2,$3,$4,$5)
       ON CONFLICT (cin) WHERE deleted_at IS NULL DO NOTHING
       RETURNING id`,
      [
        patient.fullName,
        patient.cin,
        patient.phone,
        patient.birthDate,
        patient.address,
      ],
    );

    let patientId = ins.rows[0]?.id;
    const notes = [appointment.notes];

    if (!patientId) {
      // existing patient: use the file, never overwrite their data from a public form
      const { rows } = await client.query(
        "SELECT id, birth_date FROM patients WHERE cin = $1 AND deleted_at IS NULL",
        [patient.cin],
      );
      if (!rows[0]) throw new AppError(409, "Veuillez réessayer.");
      patientId = rows[0].id;
      if (rows[0].birth_date !== patient.birthDate) {
        notes.push(
          "⚠ Date de naissance différente de la fiche : vérifier l’identité.",
        );
      }
    }

    // same request sent twice -> ignored (idempotent)
    const dup = await client.query(
      `SELECT 1 FROM appointments
       WHERE patient_id = $1 AND appointment_date = $2 AND status <> 'cancelled' AND deleted_at IS NULL`,
      [patientId, appointment.appointmentDate],
    );
    if (dup.rows.length) return;

    // 2) APPOINTMENT -> table appointments (always pending, never confirmed by the public)
    await client.query(
      `INSERT INTO appointments(patient_id, appointment_date, status, reason, notes, created_by, source)
       VALUES($1,$2,'pending',$3,$4,NULL,'online')`,
      [
        patientId,
        appointment.appointmentDate,
        appointment.reason,
        notes.filter(Boolean).join("\n") || null,
      ],
    );
  });
}
