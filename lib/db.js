import pg from 'pg';

const url = process.env.DATABASE_URL || '';

// Reuse one pool across hot reloads in dev.
export const pool =
  globalThis.__pgPool ??
  new pg.Pool({
    connectionString: url,
    ssl: url.includes('localhost') ? false : { rejectUnauthorized: false },
  });
if (process.env.NODE_ENV !== 'production') globalThis.__pgPool = pool;

export const query = (text, params) => pool.query(text, params);
