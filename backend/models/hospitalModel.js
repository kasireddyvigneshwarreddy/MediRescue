import { query } from '../config/db.js';
import { slugify } from '../utils/validators.js';

export async function findHospitals({ search = '', city = '', facility = '', emergencyOnly = false, minBeds = 0, sortBy = 'rating' } = {}) {
  const conditions = ['h.is_active = TRUE'];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(h.name ILIKE $${params.length} OR h.description ILIKE $${params.length} OR h.city ILIKE $${params.length})`);
  }
  if (city) {
    params.push(city);
    conditions.push(`LOWER(h.city) = LOWER($${params.length})`);
  }
  if (facility) {
    params.push(facility);
    conditions.push(`EXISTS (SELECT 1 FROM unnest(h.facilities) f WHERE LOWER(f) = LOWER($${params.length}))`);
  }
  if (emergencyOnly) {
    conditions.push('h.emergency_available = TRUE');
  }
  if (minBeds > 0) {
    params.push(minBeds);
    conditions.push(`h.bed_capacity >= ${params.length}`);
  }
  const sortOptions = {
    rating: 'h.rating DESC, h.name ASC',
    name: 'h.name ASC',
    beds: 'h.bed_capacity DESC, h.rating DESC',
  };
  const orderBy = sortOptions[sortBy] || sortOptions.rating;

  const result = await query(
    `SELECT h.*, COUNT(d.id)::INTEGER AS doctor_count
     FROM hospitals h
     LEFT JOIN doctors d ON d.hospital_id = h.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY h.id
     ORDER BY ${orderBy}`,
    params
  );
  return result.rows;
}

export async function findHospitalById(id) {
  const result = await query(
    `SELECT h.*, COUNT(d.id)::INTEGER AS doctor_count
     FROM hospitals h
     LEFT JOIN doctors d ON d.hospital_id = h.id
     WHERE h.id = $1
     GROUP BY h.id`,
    [id]
  );
  return result.rows[0] || null;
}

export async function getHospitalFilters() {
  const citiesResult = await query(
    `SELECT DISTINCT city FROM hospitals WHERE is_active = TRUE ORDER BY city ASC`
  );
  const facilitiesResult = await query(
    `SELECT DISTINCT unnest(facilities) AS facility FROM hospitals WHERE is_active = TRUE ORDER BY facility ASC`
  );
  return {
    cities: citiesResult.rows.map((r) => r.city),
    facilities: facilitiesResult.rows.map((r) => r.facility),
  };
}

export async function createHospital(data) {
  const baseSlug = slugify(data.name) || 'hospital';
  const slug = `${baseSlug}-${Date.now().toString().slice(-5)}`;
  const result = await query(
    `INSERT INTO hospitals (
       name, slug, description, address, city, state, pincode, phone, emergency_phone,
       email, image_url, facilities, bed_capacity, emergency_available, opening_hours, rating
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
     RETURNING *`,
    [
      data.name,
      slug,
      data.description,
      data.address,
      data.city,
      data.state,
      data.pincode || null,
      data.phone,
      data.emergencyPhone || data.phone,
      data.email || null,
      data.imageUrl || '/images/hospital-1.svg',
      data.facilities || [],
      data.bedCapacity ?? 100,
      data.emergencyAvailable ?? true,
      data.openingHours || '24/7 Emergency & OPD',
      data.rating ?? 4.5,
    ]
  );
  return result.rows[0];
}

export async function updateHospital(id, data) {
  const result = await query(
    `UPDATE hospitals
     SET name = COALESCE($1, name),
         description = COALESCE($2, description),
         address = COALESCE($3, address),
         city = COALESCE($4, city),
         state = COALESCE($5, state),
         pincode = COALESCE($6, pincode),
         phone = COALESCE($7, phone),
         emergency_phone = COALESCE($8, emergency_phone),
         email = COALESCE($9, email),
         image_url = COALESCE($10, image_url),
         facilities = COALESCE($11, facilities),
         bed_capacity = COALESCE($12, bed_capacity),
         emergency_available = COALESCE($13, emergency_available),
         opening_hours = COALESCE($14, opening_hours),
         rating = COALESCE($15, rating),
         updated_at = NOW()
     WHERE id = $16
     RETURNING *`,
    [
      data.name ?? null,
      data.description ?? null,
      data.address ?? null,
      data.city ?? null,
      data.state ?? null,
      data.pincode ?? null,
      data.phone ?? null,
      data.emergencyPhone ?? null,
      data.email ?? null,
      data.imageUrl ?? null,
      data.facilities ?? null,
      data.bedCapacity ?? null,
      data.emergencyAvailable ?? null,
      data.openingHours ?? null,
      data.rating ?? null,
      id,
    ]
  );
  return result.rows[0] || null;
}

export async function deleteHospital(id) {
  const result = await query('DELETE FROM hospitals WHERE id = $1 RETURNING id, name', [id]);
  return result.rows[0] || null;
}

export async function findHospitalsPage({ search = '', city = '', facility = '', emergencyOnly = false, minBeds = 0, sortBy = 'rating', limit = 100, offset = 0 } = {}) {
  const conditions = ['h.is_active = TRUE'];
  const params = [];
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(h.name ILIKE $${params.length} OR h.description ILIKE $${params.length} OR h.city ILIKE $${params.length})`);
  }
  if (city) {
    params.push(city);
    conditions.push(`LOWER(h.city) = LOWER($${params.length})`);
  }
  if (facility) {
    params.push(facility);
    conditions.push(`EXISTS (SELECT 1 FROM unnest(h.facilities) f WHERE LOWER(f) = LOWER($${params.length}))`);
  }
  if (emergencyOnly) conditions.push('h.emergency_available = TRUE');
  if (minBeds > 0) {
    params.push(minBeds);
    conditions.push(`h.bed_capacity >= $${params.length}`);
  }
  const sortOptions = {
    rating: 'h.rating DESC, h.name ASC',
    name: 'h.name ASC',
    beds: 'h.bed_capacity DESC, h.rating DESC',
  };
  const orderBy = sortOptions[sortBy] || sortOptions.rating;
  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const countResult = await query(
    `SELECT COUNT(DISTINCT h.id)::INTEGER AS total
     FROM hospitals h
     LEFT JOIN doctors d ON d.hospital_id = h.id
     ${whereClause}`,
    params
  );
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT h.*, COUNT(d.id)::INTEGER AS doctor_count
     FROM hospitals h
     LEFT JOIN doctors d ON d.hospital_id = h.id
     ${whereClause}
     GROUP BY h.id
     ORDER BY ${orderBy}
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}
