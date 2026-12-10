import { query } from '../config/db.js';

export async function getBookedSlotsForDoctorDate(doctorId, appointmentDate) {
  const result = await query(
    `SELECT time_slot
     FROM appointments
     WHERE doctor_id = $1
       AND appointment_date = $2::DATE
       AND status <> 'cancelled'`,
    [doctorId, appointmentDate]
  );
  return result.rows.map((r) => r.time_slot);
}

export async function createAppointment(data) {
  const result = await query(
    `INSERT INTO appointments (
       patient_id, doctor_id, hospital_id, appointment_date, time_slot,
       patient_name, patient_phone, patient_email, reason, status, notes
     )
     VALUES ($1, $2, $3, $4::DATE, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      data.patientId,
      data.doctorId,
      data.hospitalId,
      data.appointmentDate,
      data.timeSlot,
      data.patientName,
      data.patientPhone,
      data.patientEmail || null,
      data.reason,
      data.status || 'confirmed',
      data.notes || null,
    ]
  );
  return findAppointmentById(result.rows[0].id);
}

export async function findAppointmentById(id) {
  const result = await query(
    `SELECT a.*,
            d.full_name AS doctor_name, d.specialization AS doctor_specialization,
            d.consultation_fee, d.user_id AS doctor_user_id,
            h.name AS hospital_name, h.city AS hospital_city, h.address AS hospital_address,
            p.user_id AS patient_user_id
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     JOIN hospitals h ON h.id = a.hospital_id
     JOIN patients p ON p.id = a.patient_id
     WHERE a.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findAppointmentsByPatientId(patientId) {
  const result = await query(
    `SELECT a.*,
            d.full_name AS doctor_name, d.specialization AS doctor_specialization,
            d.consultation_fee, d.image_url AS doctor_image,
            h.name AS hospital_name, h.city AS hospital_city
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     JOIN hospitals h ON h.id = a.hospital_id
     WHERE a.patient_id = $1
     ORDER BY a.appointment_date DESC, a.time_slot DESC`,
    [patientId]
  );
  return result.rows;
}

export async function findAppointmentsByDoctorId(doctorId) {
  const result = await query(
    `SELECT a.*,
            h.name AS hospital_name, h.city AS hospital_city,
            u.email AS registered_patient_email
     FROM appointments a
     JOIN hospitals h ON h.id = a.hospital_id
     JOIN patients p ON p.id = a.patient_id
     JOIN users u ON u.id = p.user_id
     WHERE a.doctor_id = $1
     ORDER BY a.appointment_date DESC, a.time_slot ASC`,
    [doctorId]
  );
  return result.rows;
}

export async function findAllAppointments({ status = '', search = '', dateFrom = '', dateTo = '' } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }
  if (dateFrom) {
    params.push(dateFrom);
    conditions.push(`a.appointment_date >= ${params.length}::DATE`);
  }
  if (dateTo) {
    params.push(dateTo);
    conditions.push(`a.appointment_date <= ${params.length}::DATE`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(
      a.patient_name ILIKE $${params.length}
      OR d.full_name ILIKE $${params.length}
      OR h.name ILIKE $${params.length}
      OR a.reason ILIKE $${params.length}
    )`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT a.*,
            d.full_name AS doctor_name, d.specialization AS doctor_specialization,
            h.name AS hospital_name, h.city AS hospital_city
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     JOIN hospitals h ON h.id = a.hospital_id
     ${whereClause}
     ORDER BY a.appointment_date DESC, a.created_at DESC`,
    params
  );
  return result.rows;
}

export async function updateAppointmentStatus(id, status, notes = null) {
  const result = await query(
    `UPDATE appointments
     SET status = $1,
         notes = COALESCE($2, notes),
         updated_at = NOW()
     WHERE id = $3
     RETURNING id`,
    [status, notes, id]
  );
  if (!result.rows[0]) return null;
  return findAppointmentById(id);
}

export async function findAllAppointmentsPage({ status = '', search = '', dateFrom = '', dateTo = '', limit = 100, offset = 0 } = {}) {
  const conditions = [];
  const params = [];
  if (status) {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }
  if (dateFrom) {
    params.push(dateFrom);
    conditions.push(`a.appointment_date >= $${params.length}::DATE`);
  }
  if (dateTo) {
    params.push(dateTo);
    conditions.push(`a.appointment_date <= $${params.length}::DATE`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(a.patient_name ILIKE $${params.length} OR d.full_name ILIKE $${params.length} OR h.name ILIKE $${params.length} OR a.reason ILIKE $${params.length})`);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const joins = `FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     JOIN hospitals h ON h.id = a.hospital_id`;
  const countResult = await query(
    `SELECT COUNT(*)::INTEGER AS total ${joins} ${whereClause}`,
    params
  );
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT a.*, d.full_name AS doctor_name, d.specialization AS doctor_specialization,
            h.name AS hospital_name, h.city AS hospital_city
     ${joins}
     ${whereClause}
     ORDER BY a.appointment_date DESC, a.created_at DESC
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}

export async function findAppointmentsByDoctorIdPage(doctorId, { status = '', search = '', dateFrom = '', dateTo = '', limit = 20, offset = 0 } = {}) {
  const conditions = ['a.doctor_id = $1'];
  const params = [doctorId];
  if (status) {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }
  if (dateFrom) {
    params.push(dateFrom);
    conditions.push(`a.appointment_date >= $${params.length}::DATE`);
  }
  if (dateTo) {
    params.push(dateTo);
    conditions.push(`a.appointment_date <= $${params.length}::DATE`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(a.patient_name ILIKE $${params.length} OR a.patient_phone ILIKE $${params.length} OR a.reason ILIKE $${params.length})`);
  }
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const joins = `FROM appointments a
     JOIN hospitals h ON h.id = a.hospital_id
     JOIN patients p ON p.id = a.patient_id
     JOIN users u ON u.id = p.user_id`;
  const countResult = await query(`SELECT COUNT(*)::INTEGER AS total ${joins} ${whereClause}`, params);
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT a.*, h.name AS hospital_name, h.city AS hospital_city,
            u.email AS registered_patient_email
     ${joins}
     ${whereClause}
     ORDER BY a.appointment_date DESC, a.time_slot ASC
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}

export async function findAppointmentsByPatientIdPage(patientId, { status = '', dateFrom = '', dateTo = '', limit = 20, offset = 0 } = {}) {
  const conditions = ['a.patient_id = $1'];
  const params = [patientId];
  if (status) {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }
  if (dateFrom) {
    params.push(dateFrom);
    conditions.push(`a.appointment_date >= $${params.length}::DATE`);
  }
  if (dateTo) {
    params.push(dateTo);
    conditions.push(`a.appointment_date <= $${params.length}::DATE`);
  }
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const joins = `FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     JOIN hospitals h ON h.id = a.hospital_id`;
  const countResult = await query(`SELECT COUNT(*)::INTEGER AS total ${joins} ${whereClause}`, params);
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT a.*, d.full_name AS doctor_name, d.specialization AS doctor_specialization,
            d.consultation_fee, d.image_url AS doctor_image,
            h.name AS hospital_name, h.city AS hospital_city
     ${joins}
     ${whereClause}
     ORDER BY a.appointment_date DESC, a.time_slot DESC
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}
