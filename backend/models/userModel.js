import { query } from '../config/db.js';

export async function findUserByEmail(email) {
  const result = await query(
    `SELECT id, full_name, email, password_hash, phone, role, is_active, created_at, updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findUserById(id) {
  const result = await query(
    `SELECT id, full_name, email, phone, role, is_active, created_at, updated_at
     FROM users
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createUser({ fullName, email, passwordHash, phone, role = 'patient' }, dbClient = null) {
  const exec = dbClient ? dbClient.query.bind(dbClient) : query;
  const result = await exec(
    `INSERT INTO users (full_name, email, password_hash, phone, role)
     VALUES ($1, LOWER($2), $3, $4, $5)
     RETURNING id, full_name, email, phone, role, is_active, created_at`,
    [fullName, email, passwordHash, phone || null, role]
  );
  return result.rows[0];
}

export async function updateUserPassword(userId, passwordHash) {
  const result = await query(
    `UPDATE users
     SET password_hash = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id`,
    [passwordHash, userId]
  );
  return result.rows[0] || null;
}

export async function listAllUsers({ search = '', role = '', limit = 100, offset = 0 } = {}) {
  const conditions = [];
  const params = [];
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
  }
  if (role) {
    params.push(role);
    conditions.push(`u.role = $${params.length}`);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const countResult = await query(
    `SELECT COUNT(*)::INTEGER AS total FROM users u ${whereClause}`,
    params
  );
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.is_active, u.created_at
     FROM users u
     ${whereClause}
     ORDER BY u.created_at DESC
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );
  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}

export async function setUserActiveStatus(userId, isActive) {
  const result = await query(
    `UPDATE users
     SET is_active = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id, full_name, email, role, is_active`,
    [isActive, userId]
  );
  return result.rows[0] || null;
}
