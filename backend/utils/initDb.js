import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPool } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSqlFile(pool, filePath) {
  const sql = await fs.readFile(filePath, 'utf8');
  await pool.query(sql);
}

async function initDatabase() {
  const pool = getPool();
  const dbDir = path.resolve(__dirname, '../../database');
  try {
    console.log('Applying database schema...');
    await runSqlFile(pool, path.join(dbDir, 'schema.sql'));
    console.log('Schema applied successfully.');

    console.log('Seeding sample development data...');
    await runSqlFile(pool, path.join(dbDir, 'seed.sql'));
    console.log('Seed data inserted successfully.');
  } finally {
    await pool.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
