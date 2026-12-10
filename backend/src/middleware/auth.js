const jwt = require('jsonwebtoken');
const env = require('../config/env');
const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized('Please sign in to continue');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwt.secret);
  } catch (error) {
    throw ApiError.unauthorized('Your session has expired. Please sign in again');
  }

  const [rows] = await pool.query(
    'SELECT id, name, email, role, is_active FROM admins WHERE id = ? LIMIT 1',
    [payload.sub]
  );

  if (!rows.length || !rows[0].is_active) {
    throw ApiError.unauthorized('This administrator account is not available');
  }

  req.admin = rows[0];
  next();
});

function signToken(admin) {
  return jwt.sign(
    { sub: admin.id, email: admin.email, role: admin.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

module.exports = { authenticate, signToken };
