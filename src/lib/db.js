import { Pool } from 'pg';

const globalForPg = globalThis;
const pool = globalForPg.pgPool || new Pool({
  connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
});

if (process.env.NODE_ENV !== 'production') globalForPg.pgPool = pool;

export async function query(text, params) {
  return pool.query(text, params);
}

export default pool;
