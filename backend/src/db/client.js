import { Pool } from 'pg';
import { requireDatabaseUrl } from '../config/env.js';

let pool;

export function getDb() {
  if (!pool) {
    pool = new Pool({
      connectionString: requireDatabaseUrl(),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      maxLifetimeSeconds: 300,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10_000,
    });
    // PostgreSQL can close an idle TLS connection at any time. Handling this
    // prevents an idle client error from becoming an unhandled process error;
    // pg will remove the client and open a fresh connection on the next query.
    pool.on('error', (error) => {
      console.error(`Database pool connection error: ${error.code || error.message}`);
    });
  }
  return pool;
}

export async function closeDb() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
