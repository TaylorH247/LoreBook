import sql from 'mssql';
import { config } from './config.js';

let poolPromise = null;

function buildMssqlConfig() {
  // For production: use Azure Managed Identity or a secret store.
  const base = {
    server: config.sql.server,
    database: config.sql.database,
    options: {
      encrypt: config.sql.encrypt,
      trustServerCertificate: config.sql.trustServerCertificate
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30_000
    }
  };

  if (config.sql.trustedConnection) {
    // Windows auth requires additional driver settings. This simplest approach is:
    // use SQL login in dev, or run backend in an environment where integrated auth is configured.
    // Keeping this flag for future enhancement.
    return base;
  }

  return {
    ...base,
    user: config.sql.user,
    password: config.sql.password
  };
}

export async function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect(buildMssqlConfig());
  }
  return poolPromise;
}

export async function pingDb() {
  const pool = await getPool();
  const result = await pool.request().query('SELECT 1 AS ok');
  return result.recordset?.[0]?.ok === 1;
}
