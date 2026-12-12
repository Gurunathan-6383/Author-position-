const path = require('path');
const dotenv = require('dotenv');
const { buildAllowedOrigins } = require('./origins');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV || 'development';

// Explicit, exact origins only. CORS_ORIGIN is merged with the known Vercel
// frontend domains and local development origins. Wildcards are ignored.
const corsOrigin = buildAllowedOrigins(process.env.CORS_ORIGIN);

const env = {
  nodeEnv,
  port: Number(process.env.PORT || 4001),
  corsOrigin,

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: required('DB_NAME', 'author_position_booking'),
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    ssl: undefined,
  },

  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },

  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),

  admin: {
    name: process.env.ADMIN_NAME || 'Site Administrator',
    email: (process.env.ADMIN_EMAIL || 'admin@s3przresearch.com').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
  },

  seedDemoData: String(process.env.SEED_DEMO_DATA || 'true').toLowerCase() !== 'false',
};

const dbSslEnabled = String(process.env.DB_SSL || '').trim().toLowerCase() === 'true';
if (dbSslEnabled) {
  const caPathRaw = (process.env.DB_SSL_CA || '').trim();
  if (!caPathRaw) {
    throw new Error('DB_SSL is true but DB_SSL_CA is missing. Set DB_SSL_CA to the filesystem path of the TiDB CA PEM certificate.');
  }
  const caPath = path.isAbsolute(caPathRaw) ? caPathRaw : path.resolve(__dirname, '../../', caPathRaw);
  let ca;
  try {
    ca = require('fs').readFileSync(caPath);
  } catch (error) {
    throw new Error(
      `Unable to read DB_SSL_CA certificate file at "${caPath}". Ensure the path is correct and the file is readable. (${error.code || error.message})`
    );
  }
  if (!ca || !ca.length) {
    throw new Error(`DB_SSL_CA certificate file at "${caPath}" is empty.`);
  }
  env.db.ssl = { ca };
}

module.exports = env;
