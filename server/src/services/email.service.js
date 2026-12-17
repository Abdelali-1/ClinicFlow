import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { buildEmail } from "./email.templates.js";
import { getEmailProvider } from "./email.providers.js";

const markFailed = (id, msg) =>
  query(
    "UPDATE email_notifications SET status='failed', error_message=$2 WHERE id=$1",
    [id, String(msg).slice(0, 500)],
  );

/**
 * Sends one email for an appointment. NEVER throws: an email problem
 * must never break or cancel the appointment.
 * type: 'admin_new_request' | 'confirmation' | 'cancellation'
 */
export async function sendAppointmentEmail(appointmentId, type) {
  if (!env.emailEnabled) return;
  try {
    const { rows } = await query(
      `SELECT a.id, a.patient_id, a.appointment_date, a.reason,
              p.full_name, p.phone, p.email
       FROM appointments a JOIN patients p ON p.id = a.patient_id
       WHERE a.id = $1 AND a.deleted_at IS NULL AND p.deleted_at IS NULL`,
      [appointmentId],
    );
    const a = rows[0];
    if (!a) return;

    const to =
      type === "admin_new_request"
        ? env.adminNotifyEmails
        : a.email
          ? [a.email]
          : [];
    if (!to.length) return; // no recipient, nothing to do

    // reserve first: the unique index blocks duplicates
    const ins = await query(
      `INSERT INTO email_notifications(appointment_id, patient_id, recipient, message_type, status)
       VALUES($1,$2,$3,$4,'pending')
       ON CONFLICT (appointment_id, message_type) WHERE status <> 'failed' DO NOTHING
       RETURNING id`,
      [a.id, a.patient_id, to.join(", "), type],
    );
    if (!ins.rows[0]) return;
    const logId = ins.rows[0].id;

    try {
      const mail = buildEmail(type, {
        clinic: env.clinicName,
        name: a.full_name,
        phone: a.phone,
        date: new Date(a.appointment_date),
        reason: a.reason,
        link: `${env.clientUrl}/appointments`,
      });
      const res = await getEmailProvider().send({ to, ...mail });
      await query(
        "UPDATE email_notifications SET status='sent', provider_message_id=$2, sent_at=now() WHERE id=$1",
        [logId, res.id],
      );
    } catch (e) {
      await markFailed(logId, e.message);
    }
  } catch (e) {
    console.error("[email] unexpected error:", e.message);
  }
}
