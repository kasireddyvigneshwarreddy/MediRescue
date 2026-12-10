import { query } from '../config/db.js';

export async function createPatientProfile(userId, details = {}, dbClient = null) {
  const exec = dbClient ? dbClient.query.bind(dbClient) : query;
  const result = await exec(
    `INSERT INTO patients (
       user_id, date_of_birth, gender, blood_group, address, city,
       emergency_contact_name, emergency_contact_phone, allergies, medical_notes
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
     RETURNING *`,
    [
      userId,
      details.dateOfBirth || null,
      details.gender || null,
      details.bloodGroup || null,
      details.address || null,
      details.city || null,
      details.emergencyContactName || null,
      details.emergencyContactPhone || null,
      details.allergies || null,
      details.medicalNotes || null,
    ]
  );
  return result.rows[0];
}

export async function findPatientByUserId(userId) {
  const result = await query(
    `SELECT p.*, u.full_name, u.email, u.phone, u.role, u.is_active
     FROM patients p
     JOIN users u ON u.id = p.user_id
     WHERE p.user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

export async function updatePatientByUserId(userId, payload) {
  const result = await query(
    `UPDATE patients
     SET date_of_birth = COALESCE($1, date_of_birth),
         gender = COALESCE($2, gender),
         blood_group = COALESCE($3, blood_group),
         address = COALESCE($4, address),
         city = COALESCE($5, city),
         emergency_contact_name = COALESCE($6, emergency_contact_name),
         emergency_contact_phone = COALESCE($7, emergency_contact_phone),
         allergies = COALESCE($8, allergies),
         medical_notes = COALESCE($9, medical_notes),
         updated_at = NOW()
     WHERE user_id = $10
     RETURNING *`,
    [
      payload.dateOfBirth ?? null,
      payload.gender ?? null,
      payload.bloodGroup ?? null,
      payload.address ?? null,
      payload.city ?? null,
      payload.emergencyContactName ?? null,
      payload.emergencyContactPhone ?? null,
      payload.allergies ?? null,
      payload.medicalNotes ?? null,
      userId,
    ]
  );

  if (payload.fullName || payload.phone !== undefined) {
    await query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           updated_at = NOW()
       WHERE id = $3`,
      [payload.fullName ?? null, payload.phone ?? null, userId]
    );
  }

  return findPatientByUserId(userId);
}

export async function listAllPatients({ search = '', limit = 100, offset = 0 } = {}) {
  const params = [];
  let whereClause = '';

  if (search) {
    params.push(`%${search}%`);
    whereClause = `WHERE u.full_name ILIKE $1 OR u.email ILIKE $1 OR COALESCE(p.city, '') ILIKE $1`;
  }

  const countResult = await query(
    `SELECT COUNT(*)::INTEGER AS total
     FROM patients p
     JOIN users u ON u.id = p.user_id
     ${whereClause}`,
    params
  );
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT p.id, p.user_id, u.full_name, u.email, u.phone, u.is_active,
            p.date_of_birth, p.gender, p.blood_group, p.city, p.created_at,
            COUNT(a.id)::INTEGER AS total_appointments
     FROM patients p
     JOIN users u ON u.id = p.user_id
     LEFT JOIN appointments a ON a.patient_id = p.id
     ${whereClause}
     GROUP BY p.id, u.id
     ORDER BY p.created_at DESC
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}
