import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load env from this project
const envPath = path.join(process.cwd(), '..', 'Backend-Ejemplo', '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('DATABASE_URL not found in .env. Aborting.');
  process.exit(1);
}

const pool = new Pool({ connectionString });

async function wipe() {
  const client = await pool.connect();
  try {
    console.log('Connected to DB. Running truncation...');

    // Truncate in correct order; restart identities
    const sql = `
      BEGIN;
      TRUNCATE TABLE boletas_grupos RESTART IDENTITY CASCADE;
      TRUNCATE TABLE boletas RESTART IDENTITY CASCADE;
      TRUNCATE TABLE materias_grupos RESTART IDENTITY CASCADE;
      TRUNCATE TABLE materias RESTART IDENTITY CASCADE;
      TRUNCATE TABLE grupos RESTART IDENTITY CASCADE;
      TRUNCATE TABLE periodos RESTART IDENTITY CASCADE;
      TRUNCATE TABLE estudiantes RESTART IDENTITY CASCADE;
      COMMIT;
    `;

    await client.query(sql);
    console.log('All target tables truncated and identities reset.');
  } catch (err) {
    console.error('Error wiping database:', err.message || err);
    try { await client.query('ROLLBACK'); } catch (e) {}
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

(async () => {
  console.log('Wipe script for Backend-Ejemplo DB starting.');
  console.log('DATABASE_URL=', connectionString.split('@')[0] + '@****');
  await wipe();
})();
