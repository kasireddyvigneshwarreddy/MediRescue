import { getClient } from '../config/db.js';

export async function replaceDoctorAvailability(doctorId, windows) {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM doctor_availability WHERE doctor_id = $1', [doctorId]);
    for (const window of windows) {
      await client.query(
        `INSERT INTO doctor_availability
          (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_active)
         VALUES ($1, $2, $3::TIME, $4::TIME, $5, TRUE)`,
        [doctorId, window.dayOfWeek, window.startTime, window.endTime, window.slotDurationMinutes]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
