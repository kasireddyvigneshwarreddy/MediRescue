import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

let poolInstance = null;

export function getPool() {
  if (!poolInstance) {
    if (!env.databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not configured.');
    }
    poolInstance = new Pool({
      connectionString: env.databaseUrl,
      ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
    });
  }
  return poolInstance;
}

export function setPool(customPool) {
  poolInstance = customPool;
}

export async function query(text, params = []) {
  const pool = getPool();
  return pool.query(text, params);
}

export async function getClient() {
  const pool = getPool();
  return pool.connect();
}

export async function testDbConnection() {
  const result = await query('SELECT NOW() AS server_time');
  return result.rows[0];
}
