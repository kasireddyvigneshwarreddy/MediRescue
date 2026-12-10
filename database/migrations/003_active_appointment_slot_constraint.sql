-- Protect active doctor appointment slots against concurrent booking races.
-- Cancelled appointments do not reserve the slot and can be rebooked.
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_doctor_slot
  ON appointments (doctor_id, appointment_date, time_slot)
  WHERE status <> 'cancelled';
