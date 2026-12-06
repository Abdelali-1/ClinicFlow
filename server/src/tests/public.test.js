import request from 'supertest';
import app from '../app.js';
import { pool } from '../config/db.js';

const cin = 'P' + Date.now().toString().slice(-8);
const botCin = 'B' + Date.now().toString().slice(-8);
const future = () => {
  const d = new Date(Date.now() + 5 * 864e5);
  d.setUTCHours(10, 0, 0, 0);
  return d.toISOString();
};
const body = (over = {}) => ({
  patient: { fullName: 'Test Public', cin, phone: '0612345678', birthDate: '1990-01-01' },
  appointment: { appointmentDate: future(), reason: 'Consultation' },
  ...over,
});
const post = (b) => request(app).post('/api/public/appointment-requests').send(b);

afterAll(async () => {
  await pool.query(
    'DELETE FROM appointments WHERE patient_id IN (SELECT id FROM patients WHERE cin = ANY($1))', [[cin, botCin]]);
  await pool.query('DELETE FROM patients WHERE cin = ANY($1)', [[cin, botCin]]);
  await pool.end();
});

describe('Public appointment request', () => {
  test('creates the patient AND a pending online appointment, in separate tables', async () => {
    expect((await post(body())).status).toBe(201);
    const p = await pool.query('SELECT id, phone FROM patients WHERE cin = $1', [cin]);
    expect(p.rows).toHaveLength(1);
    expect(p.rows[0].phone).toBe('+212612345678');
    const a = await pool.query('SELECT status, source, created_by FROM appointments WHERE patient_id = $1', [p.rows[0].id]);
    expect(a.rows).toEqual([{ status: 'pending', source: 'online', created_by: null }]);
  });

  test('same request twice -> still one appointment', async () => {
    const b = body();
    await post(b);
    await post(b);
    const r = await pool.query(
      'SELECT COUNT(*)::int AS n FROM appointments a JOIN patients p ON p.id = a.patient_id WHERE p.cin = $1 AND a.appointment_date = $2',
      [cin, b.appointment.appointmentDate]);
    expect(r.rows[0].n).toBe(1);
  });

  test('cannot set the status -> 400', async () => {
    const res = await post(body({ appointment: { appointmentDate: future(), reason: 'Test', status: 'confirmed' } }));
    expect(res.status).toBe(400);
  });

  test('script in the name -> 400', async () => {
    const res = await post(body({ patient: { fullName: '<script>alert(1)</script>', cin, phone: '0612345678', birthDate: '1990-01-01' } }));
    expect(res.status).toBe(400);
  });

  test('SQL injection in the CIN -> 400', async () => {
    const res = await post(body({ patient: { fullName: 'Test', cin: "x' OR 1=1; --", phone: '0612345678', birthDate: '1990-01-01' } }));
    expect(res.status).toBe(400);
  });

  test('past date -> 400', async () => {
    const res = await post(body({ appointment: { appointmentDate: '2020-01-01T10:00:00.000Z', reason: 'Test' } }));
    expect(res.status).toBe(400);
  });

  test('honeypot filled -> 201 but nothing saved', async () => {
    const res = await post(body({
      patient: { fullName: 'Bot Test', cin: botCin, phone: '0612345678', birthDate: '1990-01-01' },
      website: 'http://spam.example',
    }));
    expect(res.status).toBe(201);
    const r = await pool.query('SELECT 1 FROM patients WHERE cin = $1', [botCin]);
    expect(r.rows).toHaveLength(0);
  });

  test('unknown origin -> 403', async () => {
    const res = await request(app).post('/api/public/appointment-requests').set('Origin', 'http://evil.example').send(body());
    expect(res.status).toBe(403);
  });
});