const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const { normalizeOrigin } = require('./config/origins');
const pool = require('./config/db');
const publicRoutes = require('./routes/public.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const app = express();
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
const allowedOrigins = new Set(env.corsOrigin);

if (env.nodeEnv !== 'production') {
  // eslint-disable-next-line no-console
  console.log(`[cors] ${allowedOrigins.size} allowed origin(s): ${env.corsOrigin.join(', ')}`);
}

const corsOptions = {
  origin: (origin, callback) => {
    // Non-browser requests (curl, server-to-server) have no Origin header.
    if (!origin) {
      return callback(null, true);
    }

    const normalized = normalizeOrigin(origin);
    if (normalized && allowedOrigins.has(normalized)) {
      return callback(null, true);
    }

    // Log the rejected origin, but never log secrets. The full allow-list is
    // only printed outside production to avoid leaking deployment topology.
    if (env.nodeEnv === 'production') {
      // eslint-disable-next-line no-console
      console.warn(`[cors] Rejected origin: ${origin} (not in ${allowedOrigins.size} allowed origins)`);
    } else {
      // eslint-disable-next-line no-console
      console.warn(`[cors] Rejected origin: ${origin}`);
      // eslint-disable-next-line no-console
      console.warn(`[cors] Allowed origins: ${env.corsOrigin.join(', ')}`);
    }

    const err = new Error('Origin not allowed by CORS');
    err.statusCode = 403;
    err.code = 'CORS_ORIGIN_DENIED';
    return callback(err);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  optionsSuccessStatus: 204,
  maxAge: 86400,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.get('/', (req, res) => {
  res.json({
    name: 'Author Position Booking API',
    status: 'ok',
    version: '1.0.0',
  });
});
app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
});
app.use('/api/public', publicRoutes);
app.use('/api/admin/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
module.exports = app;