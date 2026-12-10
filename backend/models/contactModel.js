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

export async function listContactMessages() {
  const result = await query(
    `SELECT * FROM contact_messages ORDER BY created_at DESC`
  );
  return result.rows;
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
