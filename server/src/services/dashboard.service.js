import { query } from "../config/db.js";

const TZ = `'Africa/Casablanca'`;

export async function getStats(){
    const {rows} = await query(`
        SELECT 
            (SELECT COUNT(*)::int FROM patients WHERE deleted_at IS NULL) AS "totalPatients",
            (SELECT COUNT(*)::int FROM appointments 
                 WHERE appointment_date >= date_trunc('day', now())
                    AND appointment_date <  date_trunc('day', now()) + interval '1 day'
                    AND deleted_at IS NULL) AS "todayAppointments",
            (SELECT COUNT(*)::int FROM appointments WHERE status = 'pending' AND deleted_at IS NULL) AS "pending",
            (SELECT COUNT(*)::int FROM appointments WHERE status = 'confirmed') AS "confirmed"
        `) ;
    return rows[0];
}

export async function getCharts() {
  const [daily, status, source, patients, online] = await Promise.all([
    // appointments per day: 6 days back to 7 days ahead, in the clinic's time zone
    query(`
      WITH t AS (SELECT date_trunc('day', now() AT TIME ZONE ${TZ}) AS today)
      SELECT to_char(d, 'YYYY-MM-DD') AS day,
             COUNT(a.id)::int AS total,
             COUNT(a.id) FILTER (WHERE a.status = 'confirmed')::int AS confirmed,
             COUNT(a.id) FILTER (WHERE a.status = 'pending')::int   AS pending,
             COUNT(a.id) FILTER (WHERE a.status = 'cancelled')::int AS cancelled
      FROM t,
           generate_series(t.today - interval '6 days', t.today + interval '7 days', interval '1 day') AS d
      LEFT JOIN appointments a
        ON a.deleted_at IS NULL
       AND a.appointment_date >= d AT TIME ZONE ${TZ}
       AND a.appointment_date <  (d + interval '1 day') AT TIME ZONE ${TZ}
      GROUP BY d ORDER BY d`),

    query(`SELECT status, COUNT(*)::int AS n FROM appointments WHERE deleted_at IS NULL GROUP BY status`),
    query(`SELECT source, COUNT(*)::int AS n FROM appointments WHERE deleted_at IS NULL GROUP BY source`),

    // new patients per month, last 6 months
    query(`
      WITH t AS (SELECT date_trunc('month', now() AT TIME ZONE ${TZ}) AS this_month)
      SELECT to_char(m, 'YYYY-MM') AS month, COUNT(p.id)::int AS count
      FROM t,
           generate_series(t.this_month - interval '5 months', t.this_month, interval '1 month') AS m
      LEFT JOIN patients p
        ON p.deleted_at IS NULL
       AND p.created_at >= m AT TIME ZONE ${TZ}
       AND p.created_at <  (m + interval '1 month') AT TIME ZONE ${TZ}
      GROUP BY m ORDER BY m`),

    query(`SELECT COUNT(*)::int AS n FROM appointments
           WHERE deleted_at IS NULL AND source = 'online' AND status = 'pending'`),
  ]);

  const byStatus = { pending: 0, confirmed: 0, cancelled: 0 };
  status.rows.forEach((r) => { byStatus[r.status] = r.n; });
  const bySource = { online: 0, staff: 0 };
  source.rows.forEach((r) => { bySource[r.source] = r.n; });

  return {
    daily: daily.rows,
    byStatus,
    bySource,
    patientsPerMonth: patients.rows,
    pendingOnline: online.rows[0].n,
  };
}