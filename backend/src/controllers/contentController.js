const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  contentConfig,
  attachPositions,
  fetchPositionsForListings,
  positionLabel,
  publicListingShape,
  publicPaperShape,
} = require('../utils/content');

const FIELDS = {
  book_chapter: [
    'title',
    'book_name',
    'chapter_link',
    'indexing',
    'quartile',
    'acceptance_duration',
    'publication_duration',
    'payment_terms',
    'description',
    'is_published',
  ],
  research_paper: [
    'title',
    'publication_level',
    'target_journal',
    'journal_link',
    'issue_type',
    'quartile',
    'acceptance_duration',
    'publication_duration',
    'payment_terms',
    'description',
    'is_published',
  ],
};

function createContentController(type) {
  const config = contentConfig(type);
  const fields = FIELDS[type];
  const shape = type === 'book_chapter' ? publicListingShape : publicPaperShape;

  const applyValues = (body) =>
    fields.map((field) => {
      if (field === 'is_published') return body[field] ? 1 : 0;
      const value = body[field];
      return value === undefined ? null : value;
    });

  async function loadOne(id) {
    const [rows] = await pool.query(
      `SELECT t.*,
        (SELECT COUNT(*) FROM client_enquiries e
          WHERE e.${config.foreignKey} = t.id
            AND e.status IN ('pending', 'approved', 'booked')) AS active_enquiries
       FROM ${config.listingTable} t WHERE t.id = ? LIMIT 1`,
      [id]
    );
    if (!rows.length) return null;
    const positions = await fetchPositionsForListings(pool, config, [id]);
    const [listing] = attachPositions([shape(rows[0])], positions);
    listing.active_enquiries = Number(rows[0].active_enquiries);
    return listing;
  }

  const list = asyncHandler(async (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(60, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || '').trim();
    const published = String(req.query.published || 'all');
    const level = String(req.query.level || '').trim();
    const issueType = String(req.query.issue_type || '').trim();

    const where = [];
    const params = [];

    if (search) {
      const searchColumn = type === 'book_chapter' ? 'book_name' : 'target_journal';
      where.push(`(t.title LIKE ? OR t.${searchColumn} LIKE ?)`);
      params.push(`%${search}%`, `%${search}%`);
    }
    if (published === 'published') where.push('t.is_published = 1');
    if (published === 'draft') where.push('t.is_published = 0');
    if (level) {
      where.push(`t.${type === 'book_chapter' ? 'indexing' : 'publication_level'} LIKE ?`);
      params.push(`%${level}%`);
    }
    if (type === 'research_paper' && ['Special Issue', 'Regular Issue'].includes(issueType)) {
      where.push('t.issue_type = ?');
      params.push(issueType);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [[countRow]] = await pool.query(
      `SELECT COUNT(*) AS total FROM ${config.listingTable} t ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT t.*,
        (SELECT COUNT(*) FROM client_enquiries e
          WHERE e.${config.foreignKey} = t.id
            AND e.status IN ('pending', 'approved', 'booked')) AS active_enquiries
       FROM ${config.listingTable} t ${whereSql}
       ORDER BY t.created_at DESC, t.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const positions = await fetchPositionsForListings(pool, config, rows.map((row) => row.id));
    const data = attachPositions(rows.map(shape), positions).map((listing, index) => ({
      ...listing,
      active_enquiries: Number(rows[index].active_enquiries),
    }));

    res.json({
      data,
      meta: {
        total: Number(countRow.total),
        page,
        limit,
        pages: Math.max(1, Math.ceil(Number(countRow.total) / limit)),
      },
    });
  });

  const getOne = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const listing = await loadOne(id);
    if (!listing) throw ApiError.notFound('Record not found');
    res.json({ data: listing });
  });

  const create = asyncHandler(async (req, res) => {
    const body = req.body;
    const connection = await pool.getConnection();
    let newId;
    try {
      await connection.beginTransaction();
      const [result] = await connection.query(
        `INSERT INTO ${config.listingTable} (${fields.join(', ')})
         VALUES (${fields.map(() => '?').join(', ')})`,
        applyValues(body)
      );
      newId = result.insertId;

      for (const position of body.positions) {
        await connection.query(
          `INSERT INTO ${config.positionsTable}
            (${config.foreignKey}, position_number, position_label, price, status)
           VALUES (?, ?, ?, ?, ?)`,
          [newId, position.position_number, positionLabel(position.position_number), position.price, position.status]
        );
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    const listing = await loadOne(newId);
    res.status(201).json({ data: listing, message: 'Record created successfully' });
  });

  const update = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const body = req.body;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [existing] = await connection.query(
        `SELECT id FROM ${config.listingTable} WHERE id = ? LIMIT 1 FOR UPDATE`,
        [id]
      );
      if (!existing.length) throw ApiError.notFound('Record not found');

      await connection.query(
        `UPDATE ${config.listingTable}
         SET ${fields.map((field) => `${field} = ?`).join(', ')}
         WHERE id = ?`,
        [...applyValues(body), id]
      );

      const [positions] = await connection.query(
        `SELECT * FROM ${config.positionsTable}
         WHERE ${config.foreignKey} = ? ORDER BY position_number FOR UPDATE`,
        [id]
      );
      const byNumber = new Map(positions.map((position) => [position.position_number, position]));
      const submittedNumbers = new Set();

      for (const position of body.positions) {
        submittedNumbers.add(position.position_number);
        const current = byNumber.get(position.position_number);

        if (current) {
          const locked = current.reserved_enquiry_id !== null || current.status === 'pending';
          const nextStatus = locked ? current.status : position.status;
          await connection.query(
            `UPDATE ${config.positionsTable}
             SET position_label = ?, price = ?, status = ?
             WHERE id = ?`,
            [positionLabel(position.position_number), position.price, nextStatus, current.id]
          );
        } else {
          await connection.query(
            `INSERT INTO ${config.positionsTable}
              (${config.foreignKey}, position_number, position_label, price, status)
             VALUES (?, ?, ?, ?, ?)`,
            [id, position.position_number, positionLabel(position.position_number), position.price, position.status]
          );
        }
      }

      for (const position of positions) {
        if (submittedNumbers.has(position.position_number)) continue;
        if (position.reserved_enquiry_id === null && position.status !== 'pending') {
          await connection.query(`DELETE FROM ${config.positionsTable} WHERE id = ?`, [position.id]);
        }
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    const listing = await loadOne(id);
    res.json({ data: listing, message: 'Record updated successfully' });
  });

  const remove = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');

    const [[active]] = await pool.query(
      `SELECT COUNT(*) AS total FROM client_enquiries
       WHERE ${config.foreignKey} = ? AND status IN ('pending', 'approved', 'booked')`,
      [id]
    );

    if (Number(active.total) > 0) {
      throw ApiError.conflict(
        'This record has active enquiries. Approve, reject or delete those enquiries before removing it.'
      );
    }

    const [result] = await pool.query(`DELETE FROM ${config.listingTable} WHERE id = ?`, [id]);
    if (result.affectedRows === 0) throw ApiError.notFound('Record not found');

    res.json({ message: 'Record deleted successfully' });
  });

  const updatePositionStatus = asyncHandler(async (req, res) => {
    const listingId = Number.parseInt(req.params.id, 10);
    const positionId = Number.parseInt(req.params.positionId, 10);
    if (!Number.isInteger(listingId) || !Number.isInteger(positionId)) {
      throw ApiError.badRequest('Invalid position reference');
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.query(
        `SELECT * FROM ${config.positionsTable}
         WHERE id = ? AND ${config.foreignKey} = ? LIMIT 1 FOR UPDATE`,
        [positionId, listingId]
      );
      if (!rows.length) throw ApiError.notFound('Position not found');

      const position = rows[0];
      if (position.reserved_enquiry_id !== null || position.status === 'pending') {
        throw ApiError.conflict(
          'An active enquiry is holding this position. Approve, reject or delete that enquiry before changing availability.'
        );
      }

      await connection.query(
        `UPDATE ${config.positionsTable} SET status = ? WHERE id = ?`,
        [req.body.status, positionId]
      );

      await connection.commit();

      res.json({
        data: {
          id: positionId,
          status: req.body.status,
          position_label: position.position_label,
          position_number: position.position_number,
          price: Number(position.price),
        },
        message:
          req.body.status === 'available'
            ? 'Position is now available for enquiries'
            : 'Position marked as booked (offline)',
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  });

  return { list, getOne, create, update, remove, updatePositionStatus };
}

module.exports = { createContentController };
