
import { buildEmail } from '../services/email.templates.js';

const base = {
  clinic: 'ClinicFlow',
  name: '<script>alert(1)</script>',
  phone: '0600000000',
  date: new Date('2030-06-15T10:00:00Z'),
  reason: 'Consultation',
  link: 'http://localhost:5173/appointments',
};

describe('buildEmail', () => {
  describe('admin_new_request', () => {
    test('escapes HTML typed by visitors', () => {
      const { html } = buildEmail('admin_new_request', base);

      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;');
    });

    test('escapes HTML attributes and event handlers', () => {
      const { html } = buildEmail('admin_new_request', {
        ...base,
        name: '<img src=x onerror=alert(1)>',
      });

      // Visitor input must not create an actual HTML element.
      expect(html).not.toContain('<img');
      expect(html).toContain('&lt;img');
      expect(html).toContain('&gt;');

      // The event handler is escaped text, not an executable attribute.
      expect(html).toContain('onerror=alert(1)');
    });

    test('does not expose the patient CIN', () => {
      const { html, text, subject } = buildEmail(
        'admin_new_request',
        {
          ...base,
          name: 'Youssef',
          cin: 'AB123456',
        },
      );

      expect(html).not.toContain('AB123456');
      expect(text).not.toContain('AB123456');
      expect(subject).not.toContain('AB123456');
      expect(text).not.toMatch(/CIN/i);
    });

    test('removes line breaks from the subject', () => {
      const { subject } = buildEmail('admin_new_request', {
        ...base,
        name: 'A\r\nBcc: attacker@example.com',
      });

      // CR/LF must never be present in the subject.
      expect(subject).not.toMatch(/[\r\n]/);
    });

    test('does not allow subject header injection through line breaks', () => {
      const { subject } = buildEmail('admin_new_request', {
        ...base,
        name: 'Youssef\r\nBcc: attacker@example.com',
      });

      expect(subject).not.toMatch(/[\r\n]/);
    });
  });

  describe('confirmation', () => {
    test('displays the Casablanca time', () => {
      const { text } = buildEmail('confirmation', {
        ...base,
        name: 'Youssef',
      });

      expect(text).toContain('11:00');
    });

    test('does not expose the appointment reason', () => {
      const { text, html, subject } = buildEmail('confirmation', {
        ...base,
        name: 'Youssef',
      });

      expect(text).not.toContain('Consultation');
      expect(html).not.toContain('Consultation');
      expect(subject).not.toContain('Consultation');
    });
  });

  describe('validation', () => {
    test('throws for an unknown email type', () => {
      expect(() => buildEmail('nope', base)).toThrow();
    });
  });
});
