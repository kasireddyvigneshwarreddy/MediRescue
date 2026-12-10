import { query } from '../config/db.js';

export async function findDoctors({ search = '', specialization = '', hospitalId = null, availableOnly = false, minExperience = 0, sortBy = 'rating' } = {}) {
  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(d.full_name ILIKE $${params.length} OR d.specialization ILIKE $${params.length} OR h.name ILIKE $${params.length})`);
  }
  if (specialization) {
    params.push(specialization);
    conditions.push(`LOWER(d.specialization) = LOWER($${params.length})`);
  }
  if (hospitalId) {
    params.push(hospitalId);
    conditions.push(`d.hospital_id = $${params.length}`);
  }
  if (availableOnly) {
    conditions.push('d.is_available = TRUE');
  }
  if (minExperience > 0) {
    params.push(minExperience);
    conditions.push(`d.experience_years >= ${params.length}`);
  }
  const sortOptions = {
    rating: 'd.rating DESC, d.full_name ASC',
    fee: 'd.consultation_fee ASC, d.rating DESC',
    experience: 'd.experience_years DESC, d.rating DESC',
  };
  const orderBy = sortOptions[sortBy] || sortOptions.rating;

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT d.*, h.name AS hospital_name, h.city AS hospital_city, h.address AS hospital_address
     FROM doctors d
     JOIN hospitals h ON h.id = d.hospital_id
     ${whereClause}
     ORDER BY ${orderBy}`,
    params
  );
  return result.rows;
}

export async function findDoctorById(id) {
  const result = await query(
    `SELECT d.*, h.name AS hospital_name, h.city AS hospital_city, h.address AS hospital_address, h.phone AS hospital_phone
     FROM doctors d
     JOIN hospitals h ON h.id = d.hospital_id
     WHERE d.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findDoctorByUserId(userId) {
  const result = await query(
    `SELECT d.*, h.name AS hospital_name, h.city AS hospital_city
     FROM doctors d
     JOIN hospitals h ON h.id = d.hospital_id
     WHERE d.user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

export async function getSpecializations() {
  const result = await query(
    `SELECT DISTINCT specialization FROM doctors ORDER BY specialization ASC`
  );
  return result.rows.map((r) => r.specialization);
}

export async function getDoctorAvailabilityWindows(doctorId, dayOfWeek = null) {
  if (dayOfWeek !== null && dayOfWeek !== undefined) {
    const result = await query(
      `SELECT * FROM doctor_availability
       WHERE doctor_id = $1 AND day_of_week = $2 AND is_active = TRUE
       ORDER BY start_time ASC`,
      [doctorId, dayOfWeek]
    );
    return result.rows;
  }
  const result = await query(
    `SELECT * FROM doctor_availability
     WHERE doctor_id = $1 AND is_active = TRUE
     ORDER BY day_of_week ASC, start_time ASC`,
    [doctorId]
  );
  return result.rows;
}

export async function createDoctor(data) {
  const result = await query(
    `INSERT INTO doctors (
       user_id, hospital_id, full_name, email, phone, specialization,
       qualifications, experience_years, consultation_fee, bio, image_url, rating, is_available
     )
     VALUES ($1, $2, $3, LOWER($4), $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING *`,
    [
      data.userId || null,
      data.hospitalId,
      data.fullName,
      data.email,
      data.phone || null,
      data.specialization,
      data.qualifications,
      data.experienceYears ?? 5,
      data.consultationFee ?? 600,
      data.bio || '',
      data.imageUrl || '/images/doctor-1.svg',
      data.rating ?? 4.7,
      data.isAvailable ?? true,
    ]
  );
  const doctor = result.rows[0];

  // Seed default Mon-Sat availability windows for newly added doctors
  await query(
    `INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes)
     SELECT $1, day_num, '09:30'::TIME, '13:00'::TIME, 30
     FROM generate_series(1, 6) AS day_num
     ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING`,
    [doctor.id]
  );

  return findDoctorById(doctor.id);
}

export async function updateDoctor(id, data) {
  const result = await query(
    `UPDATE doctors
     SET hospital_id = COALESCE($1, hospital_id),
         full_name = COALESCE($2, full_name),
         email = COALESCE(LOWER($3), email),
         phone = COALESCE($4, phone),
         specialization = COALESCE($5, specialization),
         qualifications = COALESCE($6, qualifications),
         experience_years = COALESCE($7, experience_years),
         consultation_fee = COALESCE($8, consultation_fee),
         bio = COALESCE($9, bio),
         image_url = COALESCE($10, image_url),
         is_available = COALESCE($11, is_available),
         updated_at = NOW()
     WHERE id = $12
     RETURNING id`,
    [
      data.hospitalId ?? null,
      data.fullName ?? null,
      data.email ?? null,
      data.phone ?? null,
      data.specialization ?? null,
      data.qualifications ?? null,
      data.experienceYears ?? null,
      data.consultationFee ?? null,
      data.bio ?? null,
      data.imageUrl ?? null,
      data.isAvailable ?? null,
      id,
    ]
  );
  if (!result.rows[0]) return null;
  return findDoctorById(id);
}

export async function deleteDoctor(id) {
  const result = await query('DELETE FROM doctors WHERE id = $1 RETURNING id, full_name', [id]);
  return result.rows[0] || null;
}

export async function findDoctorsPage({ search = '', specialization = '', hospitalId = null, availableOnly = false, minExperience = 0, sortBy = 'rating', limit = 100, offset = 0 } = {}) {
  const conditions = [];
  const params = [];
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(d.full_name ILIKE $${params.length} OR d.specialization ILIKE $${params.length} OR h.name ILIKE $${params.length})`);
  }
  if (specialization) {
    params.push(specialization);
    conditions.push(`LOWER(d.specialization) = LOWER($${params.length})`);
  }
  if (hospitalId) {
    params.push(hospitalId);
    conditions.push(`d.hospital_id = $${params.length}`);
  }
  if (availableOnly) conditions.push('d.is_available = TRUE');
  if (minExperience > 0) {
    params.push(minExperience);
    conditions.push(`d.experience_years >= $${params.length}`);
  }
  const sortOptions = {
    rating: 'd.rating DESC, d.full_name ASC',
    fee: 'd.consultation_fee ASC, d.rating DESC',
    experience: 'd.experience_years DESC, d.rating DESC',
  };
  const orderBy = sortOptions[sortBy] || sortOptions.rating;
  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const countResult = await query(
    `SELECT COUNT(*)::INTEGER AS total
     FROM doctors d JOIN hospitals h ON h.id = d.hospital_id
     ${whereClause}`,
    params
  );
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT d.*, h.name AS hospital_name, h.city AS hospital_city, h.address AS hospital_address
     FROM doctors d
     JOIN hospitals h ON h.id = d.hospital_id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}
