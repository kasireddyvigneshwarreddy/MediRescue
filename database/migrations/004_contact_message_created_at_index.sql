-- Support contact-message date range queries across all statuses.
-- Safe to run repeatedly in an existing PostgreSQL installation.
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON contact_messages (created_at DESC);
