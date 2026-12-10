-- Add indexes used by MediRescue directory and administrator queries.
-- Safe to run repeatedly in an existing PostgreSQL installation.

CREATE INDEX IF NOT EXISTS idx_appointments_status_date
  ON appointments (status, appointment_date DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created
  ON contact_messages (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_doctors_rating_experience
  ON doctors (rating DESC, experience_years DESC);

CREATE INDEX IF NOT EXISTS idx_hospitals_emergency_city
  ON hospitals (city)
  WHERE is_active = TRUE AND emergency_available = TRUE;
