ALTER TABLE patients ADD COLUMN IF NOT EXISTS sms_notifications_enabled BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS email VARCHAR(254);

CREATE TYPE email_type   AS ENUM ('admin_new_request', 'confirmation', 'cancellation', 'request_received');
CREATE TYPE email_status AS ENUM ('pending', 'sent', 'failed');

CREATE TABLE email_notifications (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id      UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  patient_id          UUID NOT NULL REFERENCES patients(id)     ON DELETE CASCADE,
  recipient           TEXT NOT NULL,
  message_type        email_type   NOT NULL,
  status              email_status NOT NULL DEFAULT 'pending',
  provider_message_id TEXT,
  error_message       TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at             TIMESTAMPTZ
);

CREATE UNIQUE INDEX email_no_duplicate
  ON email_notifications (appointment_id, message_type) WHERE status <> 'failed';
CREATE INDEX idx_email_appointment ON email_notifications (appointment_id);