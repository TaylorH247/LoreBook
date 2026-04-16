import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 5050),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  copilotSecret: process.env.COPILOT_DIRECT_LINE_SECRET || '',
  sql: {
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    encrypt: String(process.env.SQL_ENCRYPT || 'false').toLowerCase() === 'true',
    trustServerCertificate:
      String(process.env.SQL_TRUST_SERVER_CERTIFICATE || 'true').toLowerCase() === 'true',
    trustedConnection: String(process.env.SQL_TRUSTED_CONNECTION || 'false').toLowerCase() === 'true'
  }
};

export const sqlConfigured = Boolean(config.sql.server && config.sql.database);

if (!config.sql.server) {
  // eslint-disable-next-line no-console
  console.warn('Missing SQL_SERVER in environment; DB routes will fail until configured.');
}

if (!config.sql.database) {
  // eslint-disable-next-line no-console
  console.warn('Missing SQL_DATABASE in environment; DB routes will fail until configured.');
}
