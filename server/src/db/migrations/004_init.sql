ALTER TABLE appointments
    ADD COLUMN IF NOT EXISTS source VARCHAR(10) NOT NULL DEFAULT 'staff'
    CHECK (source IN ('staff', 'online'));

CREATE INDEX IF NOT EXISTS idx_appt_online_pending
    ON appointments (created_at DESC)
    WHERE source = 'online' AND status = 'pending' AND deleted_at IS NULL;