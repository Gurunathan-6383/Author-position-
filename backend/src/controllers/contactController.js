const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listMessages = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  const status = String(req.query.status || 'all');
  const search = String(req.query.search || '').trim();

  const where = [];
  const params = [];

  if (['new', 'read', 'replied'].includes(status)) {
    where.push('status = ?');
    params.push(status);
  }
  if (search) {
    where.push('(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM contact_messages ${whereSql}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT * FROM contact_messages ${whereSql}
     ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [statusRows] = await pool.query(
    'SELECT status, COUNT(*) AS total FROM contact_messages GROUP BY status'
  );
  const counts = { new: 0, read: 0, replied: 0, total: 0 };
  for (const row of statusRows) {
    counts[row.status] = Number(row.total);
    counts.total += Number(row.total);
  }

  res.json({
    data: rows,
    meta: {
      total: Number(countRow.total),
      page,
      limit,
      pages: Math.max(1, Math.ceil(Number(countRow.total) / limit)),
      counts,
    },
  });
});

const getMessage = asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid message id');

  const [rows] = await pool.query('SELECT * FROM contact_messages WHERE id = ? LIMIT 1', [id]);
  if (!rows.length) throw ApiError.notFound('Message not found');

  res.json({ data: rows[0] });
});

const updateMessageStatus = asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid message id');

  const [result] = await pool.query('UPDATE contact_messages SET status = ? WHERE id = ?', [
    req.body.status,
    id,
  ]);
  if (result.affectedRows === 0) throw ApiError.notFound('Message not found');

  res.json({ data: { id, status: req.body.status }, message: 'Message updated' });
});

const deleteMessage = asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid message id');

  const [result] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
  if (result.affectedRows === 0) throw ApiError.notFound('Message not found');

  res.json({ message: 'Message deleted' });
});

module.exports = { listMessages, getMessage, updateMessageStatus, deleteMessage };
