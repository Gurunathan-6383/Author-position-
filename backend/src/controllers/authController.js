const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../middleware/auth');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1',
    [email]
  );
  const admin = rows[0];

  if (!admin || !admin.is_active) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, admin.password_hash);
  if (!passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  await pool.query('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);

  const token = signToken(admin);

  res.json({
    data: {
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    },
    message: 'Signed in successfully',
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ data: req.admin });
});

const changePassword = asyncHandler(async (req, res) => {
  const { current_password: currentPassword, new_password: newPassword } = req.body;

  const [rows] = await pool.query('SELECT password_hash FROM admins WHERE id = ? LIMIT 1', [req.admin.id]);
  if (!rows.length) throw ApiError.unauthorized();

  const matches = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!matches) throw ApiError.badRequest('Your current password is incorrect');

  const hash = await bcrypt.hash(newPassword, env.bcryptRounds);
  await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, req.admin.id]);

  res.json({ message: 'Password updated successfully' });
});

module.exports = { login, me, changePassword };
