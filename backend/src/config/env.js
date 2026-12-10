const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

const configuredOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  nodeEnv,
  port: Number(process.env.PORT || 4001),
  corsOrigin:
    nodeEnv === 'production'
      ? configuredOrigins
      : Array.from(new Set([...configuredOrigins, ...DEV_ORIGINS])),

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: required('DB_NAME', 'author_position_booking'),
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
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

module.exports = env;
