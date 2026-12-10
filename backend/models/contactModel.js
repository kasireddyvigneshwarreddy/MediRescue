import { query } from '../config/db.js';

export async function createContactMessage({ name, email, phone, subject, message }) {
  const result = await query(
    `INSERT INTO contact_messages (name, email, phone, subject, message)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, email, phone || null, subject, message]
  );
  return result.rows[0];
}

export async function listContactMessages({ search = '', status = '', dateFrom = '', dateTo = '', limit = 100, offset = 0 } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (dateFrom) {
    params.push(dateFrom);
    conditions.push(`created_at >= ${params.length}::DATE`);
  }
  if (dateTo) {
    params.push(dateTo);
    conditions.push(`created_at < (${params.length}::DATE + INTERVAL '1 day')`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length} OR subject ILIKE $${params.length} OR message ILIKE $${params.length})`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const countResult = await query(
    `SELECT COUNT(*)::INTEGER AS total FROM contact_messages ${whereClause}`,
    params
  );
  const pageParams = [...params, limit, offset];
  const result = await query(
    `SELECT * FROM contact_messages ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
    pageParams
  );

  return { rows: result.rows, total: countResult.rows[0]?.total ?? 0 };
}

export async function updateContactMessageStatus(id, status) {
  const result = await query(
    `UPDATE contact_messages
     SET status = $1
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );
  return result.rows[0] || null;
}
