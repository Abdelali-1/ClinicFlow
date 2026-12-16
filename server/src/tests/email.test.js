import { buildEmail } from '../services/email.templates.js';

const base = {
  clinic: 'ClinicFlow',
  name: '<script>alert(1)</script>',
  phone: '0600000000',
  date: new Date('2030-06-15T10:00:00Z'), // 11:00 in Casablanca
  reason: 'Consultation',
  link: 'http://localhost:5173/appointments',
};

describe('buildEmail', () => {
  test('admin email escapes HTML typed by visitors', () => {
    const { html } = buildEmail('admin_new_request', base);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
  test('admin email leaves out the CIN', () => {
    expect(buildEmail('admin_new_request', { ...base, name: 'Youssef' }).text).not.toMatch(/CIN/);
  });
  test('confirmation shows the Casablanca time and not the reason', () => {
    const { text } = buildEmail('confirmation', { ...base, name: 'Youssef' });
    expect(text).toContain('11:00');
    expect(text).not.toContain('Consultation');
  });
  test('subject has no line breaks', () => {
    const { subject } = buildEmail('admin_new_request', { ...base, name: 'A\r\nBcc: x@y.z' });
    expect(subject).not.toMatch(/[\r\n]/);
  });
  test('unknown type throws', () => {
    expect(() => buildEmail('nope', base)).toThrow();
  });
});