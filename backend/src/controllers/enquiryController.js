const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { contentConfig } = require('../utils/content');

const ENQUIRY_FIELDS = `e.id, e.enquiry_code, e.publication_type, e.book_chapter_id, e.research_paper_id,
  e.book_chapter_position_id, e.research_paper_position_id, e.title_snapshot, e.subtitle_snapshot,
  e.position_label, e.position_number, e.price_at_enquiry, e.full_name, e.email, e.mobile, e.whatsapp,
  e.college, e.department, e.designation, e.additional_requirements, e.status, e.is_read, e.admin_note,
  e.reviewed_by_admin_id, e.reviewed_at, e.booked_at, e.created_at, e.updated_at`;

async function releasePosition(connection, enquiry) {
  const config = contentConfig(enquiry.publication_type);
  const positionId =
    enquiry.publication_type === 'book_chapter'
      ? enquiry.book_chapter_position_id
      : enquiry.research_paper_position_id;

  if (positionId) {
    await connection.query(
      `UPDATE ${config.positionsTable}
       SET status = 'available', reserved_enquiry_id = NULL
       WHERE id = ? AND reserved_enquiry_id = ?`,
      [positionId, enquiry.id]
    );
  }
}

const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  const status = String(req.query.status || 'all').trim();
  const type = String(req.query.type || 'all').trim();
  const search = String(req.query.search || '').trim();

  const where = [];
  const params = [];

  if (['pending', 'approved', 'rejected', 'booked'].includes(status)) {
    where.push('e.status = ?');
    params.push(status);
  }
  if (['book_chapter', 'research_paper'].includes(type)) {
    where.push('e.publication_type = ?');
    params.push(type);
  }
  if (search) {
    where.push(`(e.enquiry_code LIKE ? OR e.full_name LIKE ? OR e.email LIKE ?
      OR e.mobile LIKE ? OR e.title_snapshot LIKE ?)`);
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM client_enquiries e ${whereSql}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT ${ENQUIRY_FIELDS}
     FROM client_enquiries e ${whereSql}
     ORDER BY e.created_at DESC, e.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [statusRows] = await pool.query(
    `SELECT status, COUNT(*) AS total FROM client_enquiries GROUP BY status`
  );
  const counts = { pending: 0, approved: 0, rejected: 0, booked: 0, total: 0 };
  for (const row of statusRows) {
    counts[row.status] = Number(row.total);
    counts.total += Number(row.total);
  }
  const [[unreadRow]] = await pool.query(`SELECT COUNT(*) AS unread FROM client_enquiries WHERE is_read = 0`);
  counts.unread = Number(unreadRow?.unread || 0);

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

const getOne = asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid enquiry id');

  const [rows] = await pool.query(
    `SELECT ${ENQUIRY_FIELDS}, a.name AS reviewer_name
     FROM client_enquiries e
     LEFT JOIN admins a ON a.id = e.reviewed_by_admin_id
     WHERE e.id = ? LIMIT 1`,
    [id]
  );
  if (!rows.length) throw ApiError.notFound('Enquiry not found');

  // Mark as read when admin views the enquiry (notification cleared).
  if (Number(rows[0].is_read) === 0) {
    await pool.query(`UPDATE client_enquiries SET is_read = 1 WHERE id = ? AND is_read = 0`, [id]);
    rows[0].is_read = 1;
  }

  const [history] = await pool.query(
    `SELECT id, from_status, to_status, note, changed_by_name, created_at
     FROM enquiry_status_history WHERE enquiry_id = ? ORDER BY created_at ASC, id ASC`,
    [id]
  );

  res.json({ data: { ...rows[0], history } });
});

const updateStatus = asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid enquiry id');

  const { action, note } = req.body;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT * FROM client_enquiries WHERE id = ? LIMIT 1 FOR UPDATE`,
      [id]
    );
    if (!rows.length) throw ApiError.notFound('Enquiry not found');
    const enquiry = rows[0];
    const config = contentConfig(enquiry.publication_type);
    const positionId =
      enquiry.publication_type === 'book_chapter'
        ? enquiry.book_chapter_position_id
        : enquiry.research_paper_position_id;

    let nextStatus;
    let historyNote = note || '';

    if (action === 'approve') {
      if (enquiry.status !== 'pending') {
        throw ApiError.conflict(`Only pending enquiries can be approved. This enquiry is ${enquiry.status}.`);
      }
      if (!positionId) {
        throw ApiError.conflict('The linked author position no longer exists. Reject this enquiry and ask the client to re-apply.');
      }

      const [positionUpdate] = await connection.query(
        `UPDATE ${config.positionsTable}
         SET status = 'booked', reserved_enquiry_id = ?
         WHERE id = ? AND reserved_enquiry_id = ? AND status = 'pending'`,
        [id, positionId, id]
      );
      if (positionUpdate.affectedRows !== 1) {
        throw ApiError.conflict('The linked position is no longer held by this enquiry. Please refresh and try again.');
      }

      nextStatus = 'approved';
      historyNote = historyNote || 'Enquiry approved by the editorial desk; the author position is now booked.';
    } else if (action === 'reject') {
      if (!['pending', 'approved'].includes(enquiry.status)) {
        throw ApiError.conflict(
          `Only pending or approved enquiries can be rejected. This enquiry is ${enquiry.status}.`
        );
      }

      await releasePosition(connection, enquiry);
      nextStatus = 'rejected';
      historyNote = historyNote || 'Enquiry rejected; the author position has been released back to the catalogue.';
    } else {
      // action === 'booked'
      if (enquiry.status !== 'approved') {
        throw ApiError.conflict('Approve the enquiry before marking the position as booked.');
      }
      if (!positionId) {
        throw ApiError.conflict('The linked author position no longer exists.');
      }
      const [positionUpdate] = await connection.query(
        `UPDATE ${config.positionsTable}
         SET status = 'booked', reserved_enquiry_id = ?
         WHERE id = ? AND reserved_enquiry_id = ?`,
        [id, positionId, id]
      );
      if (positionUpdate.affectedRows !== 1) {
        throw ApiError.conflict('The linked position is no longer associated with this enquiry.');
      }
      nextStatus = 'booked';
      historyNote = historyNote || 'Booking confirmed. Payment and manuscript milestones are handled offline.';
    }

    const fields = ['status = ?', 'reviewed_by_admin_id = ?', 'reviewed_at = NOW()'];
    const values = [nextStatus, req.admin.id];
    if (note) {
      fields.push('admin_note = ?');
      values.push(note);
    }
    if (nextStatus === 'rejected') {
      fields.push('booked_at = NULL', 'position_lock_key = NULL');
    }
    if (nextStatus === 'booked') {
      fields.push('booked_at = NOW()');
    }
    values.push(id);

    await connection.query(`UPDATE client_enquiries SET ${fields.join(', ')} WHERE id = ?`, values);

    await connection.query(
      `INSERT INTO enquiry_status_history
        (enquiry_id, from_status, to_status, note, changed_by_admin_id, changed_by_name)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, enquiry.status, nextStatus, historyNote, req.admin.id, req.admin.name]
    );

    await connection.commit();

    res.json({
      data: { id, status: nextStatus },
      message:
        nextStatus === 'approved'
          ? 'Enquiry approved and the author position marked as booked'
          : nextStatus === 'rejected'
            ? 'Enquiry rejected and the author position released'
            : 'Enquiry marked as booked',
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

const unreadCount = asyncHandler(async (_req, res) => {
  const [[row]] = await pool.query(`SELECT COUNT(*) AS unread FROM client_enquiries WHERE is_read = 0`);
  res.json({ data: { unread: Number(row?.unread || 0) } });
});

const remove = asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid enquiry id');

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query(
      'SELECT * FROM client_enquiries WHERE id = ? LIMIT 1 FOR UPDATE',
      [id]
    );
    if (!rows.length) throw ApiError.notFound('Enquiry not found');

    const enquiry = rows[0];
    if (['pending', 'approved', 'booked'].includes(enquiry.status)) {
      await releasePosition(connection, enquiry);
    }

    await connection.query('DELETE FROM client_enquiries WHERE id = ?', [id]);
    await connection.commit();

    res.json({ message: 'Enquiry deleted and any held position was released' });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

module.exports = { list, getOne, updateStatus, remove, unreadCount };
