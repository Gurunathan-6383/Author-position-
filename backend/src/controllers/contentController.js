const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  contentConfig,
  attachPositions,
  fetchPositionsForListings,
  parseJsonArray,
  publicListingShape,
  publicPaperShape,
} = require('../utils/content');

function normalizeAuthors(authors) {
  if (!Array.isArray(authors)) return [];
  return authors
    .map((a) => ({
      name: String(a?.name || '').trim(),
      designation: String(a?.designation || '').trim(),
      affiliation: String(a?.affiliation || '').trim(),
    }))
    .filter((a) => a.name);
}

function normalizePositions(positions) {
  return (Array.isArray(positions) ? positions : []).map((p, index) => ({
    position_number: Number.isInteger(p.position_number) && p.position_number > 0 ? p.position_number : index + 1,
    position_label: String(p.position_label || '').trim() || `Author ${index + 1}`,
    price: Number(p.price || 0),
    status: p.status === 'booked' ? 'booked' : 'available',
  }));
}

function createBookChapterController() {
  const config = contentConfig('book_chapter');
  const shape = publicListingShape;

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
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || '').trim();
    const published = String(req.query.published || 'all');
    const includeArchived = String(req.query.include_archived || '') === '1';

    const where = [];
    const params = [];
    if (!includeArchived) where.push('(t.is_archived = 0 OR t.is_archived IS NULL)');
    if (search) {
      where.push('(t.title LIKE ? OR t.book_name LIKE ? OR t.publisher_name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (published === 'published') where.push('t.is_published = 1');
    if (published === 'draft') where.push('t.is_published = 0');
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM ${config.listingTable} t ${whereSql}`, params);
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
    res.json({ data, meta: { total: Number(countRow.total), page, limit, pages: Math.max(1, Math.ceil(Number(countRow.total) / limit)) } });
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
    const authors = normalizeAuthors(body.authors);
    const positions = normalizePositions(body.positions);
    const connection = await pool.getConnection();
    let newId;
    try {
      await connection.beginTransaction();
      const [result] = await connection.query(
        `INSERT INTO book_chapters
          (publisher_name, title, book_name, chapter_link, indexing, quartile,
           acceptance_duration, publication_duration, indexing_duration, payment_terms,
           description, authors_json, is_published, is_archived)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          body.publisher_name,
          body.title,
          body.book_name || body.title,
          body.chapter_link || null,
          body.indexing || 'Scopus',
          body.quartile || null,
          body.acceptance_duration,
          body.publication_duration,
          body.indexing_duration || null,
          body.payment_terms || 'After Acceptance',
          body.description || null,
          JSON.stringify(authors),
          body.is_published ? 1 : 0,
        ]
      );
      newId = result.insertId;
      for (const position of positions) {
        await connection.query(
          `INSERT INTO book_chapter_positions
            (book_chapter_id, position_number, position_label, price, status)
           VALUES (?, ?, ?, ?, ?)`,
          [newId, position.position_number, position.position_label, position.price, position.status]
        );
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    res.status(201).json({ data: await loadOne(newId), message: 'Book chapter created successfully' });
  });

  const update = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const body = req.body;
    const authors = normalizeAuthors(body.authors);
    const positions = normalizePositions(body.positions);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [existing] = await connection.query(`SELECT id FROM book_chapters WHERE id = ? LIMIT 1 FOR UPDATE`, [id]);
      if (!existing.length) throw ApiError.notFound('Record not found');

      await connection.query(
        `UPDATE book_chapters
         SET publisher_name=?, title=?, book_name=?, chapter_link=?, indexing=?, quartile=?,
             acceptance_duration=?, publication_duration=?, indexing_duration=?, payment_terms=?,
             description=?, authors_json=?, is_published=?
         WHERE id=?`,
        [
          body.publisher_name,
          body.title,
          body.book_name || body.title,
          body.chapter_link || null,
          body.indexing || 'Scopus',
          body.quartile || null,
          body.acceptance_duration,
          body.publication_duration,
          body.indexing_duration || null,
          body.payment_terms || 'After Acceptance',
          body.description || null,
          JSON.stringify(authors),
          body.is_published ? 1 : 0,
          id,
        ]
      );

      const [existingPositions] = await connection.query(
        `SELECT * FROM book_chapter_positions WHERE book_chapter_id = ? ORDER BY position_number FOR UPDATE`,
        [id]
      );
      const byNumber = new Map(existingPositions.map((p) => [p.position_number, p]));
      const submitted = new Set();

      for (const position of positions) {
        submitted.add(position.position_number);
        const current = byNumber.get(position.position_number);
        if (current) {
          const locked = current.reserved_enquiry_id !== null || current.status === 'pending';
          const nextStatus = locked ? current.status : position.status;
          await connection.query(
            `UPDATE book_chapter_positions SET position_label=?, price=?, status=? WHERE id=?`,
            [position.position_label, position.price, nextStatus, current.id]
          );
        } else {
          await connection.query(
            `INSERT INTO book_chapter_positions (book_chapter_id, position_number, position_label, price, status) VALUES (?,?,?,?,?)`,
            [id, position.position_number, position.position_label, position.price, position.status]
          );
        }
      }

      for (const current of existingPositions) {
        if (submitted.has(current.position_number)) continue;
        if (current.reserved_enquiry_id === null && current.status !== 'pending') {
          await connection.query('DELETE FROM book_chapter_positions WHERE id = ?', [current.id]);
        }
        // if locked, keep it (do not delete) to preserve booking history
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    res.json({ data: await loadOne(id), message: 'Book chapter updated successfully' });
  });

  const remove = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const [[active]] = await pool.query(
      `SELECT COUNT(*) AS total FROM client_enquiries WHERE book_chapter_id = ? AND status IN ('pending','approved','booked')`,
      [id]
    );
    if (Number(active.total) > 0) throw ApiError.conflict('This record has active enquiries. Resolve them before removing it.');
    // if has any history, archive instead of hard delete
    const [[history]] = await pool.query(`SELECT COUNT(*) AS total FROM client_enquiries WHERE book_chapter_id = ?`, [id]);
    if (Number(history.total) > 0) {
      await pool.query(`UPDATE book_chapters SET is_published=0, is_archived=1 WHERE id=?`, [id]);
      return res.json({ message: 'Record archived (history preserved)' });
    }
    const [result] = await pool.query(`DELETE FROM book_chapters WHERE id = ?`, [id]);
    if (result.affectedRows === 0) throw ApiError.notFound('Record not found');
    res.json({ message: 'Record deleted successfully' });
  });

  const updatePositionStatus = asyncHandler(async (req, res) => {
    const listingId = Number.parseInt(req.params.id, 10);
    const positionId = Number.parseInt(req.params.positionId, 10);
    if (!Number.isInteger(listingId) || !Number.isInteger(positionId)) throw ApiError.badRequest('Invalid position reference');
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.query(
        `SELECT * FROM book_chapter_positions WHERE id=? AND book_chapter_id=? LIMIT 1 FOR UPDATE`,
        [positionId, listingId]
      );
      if (!rows.length) throw ApiError.notFound('Position not found');
      const position = rows[0];
      if (position.reserved_enquiry_id !== null || position.status === 'pending') {
        throw ApiError.conflict('An active enquiry is holding this position. Resolve that enquiry before changing availability.');
      }
      await connection.query(`UPDATE book_chapter_positions SET status=? WHERE id=?`, [req.body.status, positionId]);
      await connection.commit();
      res.json({ data: { id: positionId, status: req.body.status, position_label: position.position_label, position_number: position.position_number, price: Number(position.price) }, message: req.body.status === 'available' ? 'Position is now available for enquiries' : 'Position marked as booked' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  });

  return { list, getOne, create, update, remove, updatePositionStatus };
}

function createCategoryPublicationController(defaultCategory) {
  const config = contentConfig('research_paper');
  const shape = publicPaperShape;

  async function loadOne(id, category) {
    const params = [id];
    let where = 't.id = ?';
    if (category) { where += ' AND t.category = ?'; params.push(category); }
    const [rows] = await pool.query(
      `SELECT t.*,
        (SELECT COUNT(*) FROM client_enquiries e
          WHERE e.${config.foreignKey} = t.id
            AND e.status IN ('pending', 'approved', 'booked')) AS active_enquiries
       FROM ${config.listingTable} t WHERE ${where} LIMIT 1`,
      params
    );
    if (!rows.length) return null;
    const positions = await fetchPositionsForListings(pool, config, [id]);
    const [listing] = attachPositions([shape(rows[0])], positions);
    listing.active_enquiries = Number(rows[0].active_enquiries);
    return listing;
  }

  const list = asyncHandler(async (req, res) => {
    const category = String(req.query.category || defaultCategory || '').trim();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || '').trim();
    const published = String(req.query.published || 'all');
    const includeArchived = String(req.query.include_archived || '') === '1';

    const where = [];
    const params = [];
    if (category) { where.push('t.category = ?'); params.push(category); }
    if (!includeArchived) where.push('(t.is_archived = 0 OR t.is_archived IS NULL)');
    if (search) {
      where.push('(t.title LIKE ? OR t.target_journal LIKE ? OR t.publisher_name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (published === 'published') where.push('t.is_published = 1');
    if (published === 'draft') where.push('t.is_published = 0');
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM ${config.listingTable} t ${whereSql}`, params);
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
    res.json({ data, meta: { total: Number(countRow.total), page, limit, pages: Math.max(1, Math.ceil(Number(countRow.total) / limit)) } });
  });

  const getOne = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const category = String(req.query.category || defaultCategory || '').trim() || null;
    const listing = await loadOne(id, category);
    if (!listing) throw ApiError.notFound('Record not found');
    res.json({ data: listing });
  });

  const create = asyncHandler(async (req, res) => {
    const body = req.body;
    const category = body.category || defaultCategory || 'journal_publication';
    const authors = normalizeAuthors(body.authors);
    const positions = normalizePositions(body.positions);
    const meta = { ...(body.meta || {}), indexing_duration: body.indexing_duration || (body.meta || {}).indexing_duration || '' };

    const connection = await pool.getConnection();
    let newId;
    try {
      await connection.beginTransaction();
      const [result] = await connection.query(
        `INSERT INTO research_papers
          (category, publisher_name, title, publication_level, target_journal, journal_link, issue_type, quartile,
           acceptance_duration, publication_duration, payment_terms, description, meta_json, authors_json, is_published, is_archived)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0)`,
        [
          category,
          body.publisher_name || null,
          body.title,
          (body.publication_level || 'Scopus').slice(0, 20) || 'Scopus',
          body.target_journal || body.publisher_name || '-',
          body.journal_link || null,
          (body.issue_type || 'Regular Issue').slice(0, 40) || 'Regular Issue',
          body.quartile || null,
          body.acceptance_duration || 'To be confirmed',
          body.publication_duration || 'To be confirmed',
          body.payment_terms || 'After Acceptance',
          body.description || null,
          JSON.stringify(meta),
          JSON.stringify(authors),
          body.is_published ? 1 : 0,
        ]
      );
      newId = result.insertId;
      for (const position of positions) {
        await connection.query(
          `INSERT INTO research_paper_positions (research_paper_id, position_number, position_label, price, status) VALUES (?,?,?,?,?)`,
          [newId, position.position_number, position.position_label, position.price, position.status]
        );
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    res.status(201).json({ data: await loadOne(newId, category), message: 'Publication created successfully' });
  });

  const update = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const body = req.body;
    const category = body.category || defaultCategory || 'journal_publication';
    const authors = normalizeAuthors(body.authors);
    const positions = normalizePositions(body.positions);
    const meta = { ...(body.meta || {}), indexing_duration: body.indexing_duration || (body.meta || {}).indexing_duration || '' };

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [existing] = await connection.query(`SELECT id FROM research_papers WHERE id=? LIMIT 1 FOR UPDATE`, [id]);
      if (!existing.length) throw ApiError.notFound('Record not found');

      await connection.query(
        `UPDATE research_papers
         SET category=?, publisher_name=?, title=?, publication_level=?, target_journal=?, journal_link=?, issue_type=?, quartile=?,
             acceptance_duration=?, publication_duration=?, payment_terms=?, description=?, meta_json=?, authors_json=?, is_published=?
         WHERE id=?`,
        [
          category, body.publisher_name || null, body.title,
          (body.publication_level || 'Scopus').slice(0, 20) || 'Scopus',
          body.target_journal || body.publisher_name || '-',
          body.journal_link || null,
          (body.issue_type || 'Regular Issue').slice(0, 40) || 'Regular Issue',
          body.quartile || null,
          body.acceptance_duration || 'To be confirmed',
          body.publication_duration || 'To be confirmed',
          body.payment_terms || 'After Acceptance',
          body.description || null,
          JSON.stringify(meta),
          JSON.stringify(authors),
          body.is_published ? 1 : 0,
          id,
        ]
      );

      const [existingPositions] = await connection.query(
        `SELECT * FROM research_paper_positions WHERE research_paper_id=? ORDER BY position_number FOR UPDATE`,
        [id]
      );
      const byNumber = new Map(existingPositions.map((p) => [p.position_number, p]));
      const submitted = new Set();
      for (const position of positions) {
        submitted.add(position.position_number);
        const current = byNumber.get(position.position_number);
        if (current) {
          const locked = current.reserved_enquiry_id !== null || current.status === 'pending';
          const nextStatus = locked ? current.status : position.status;
          await connection.query(`UPDATE research_paper_positions SET position_label=?, price=?, status=? WHERE id=?`, [position.position_label, position.price, nextStatus, current.id]);
        } else {
          await connection.query(`INSERT INTO research_paper_positions (research_paper_id, position_number, position_label, price, status) VALUES (?,?,?,?,?)`, [id, position.position_number, position.position_label, position.price, position.status]);
        }
      }
      for (const current of existingPositions) {
        if (submitted.has(current.position_number)) continue;
        if (current.reserved_enquiry_id === null && current.status !== 'pending') {
          await connection.query('DELETE FROM research_paper_positions WHERE id = ?', [current.id]);
        }
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    res.json({ data: await loadOne(id, category), message: 'Publication updated successfully' });
  });

  const remove = asyncHandler(async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid id');
    const [[active]] = await pool.query(`SELECT COUNT(*) AS total FROM client_enquiries WHERE research_paper_id = ? AND status IN ('pending','approved','booked')`, [id]);
    if (Number(active.total) > 0) throw ApiError.conflict('This record has active enquiries. Resolve them before removing it.');
    const [[history]] = await pool.query(`SELECT COUNT(*) AS total FROM client_enquiries WHERE research_paper_id = ?`, [id]);
    if (Number(history.total) > 0) {
      await pool.query(`UPDATE research_papers SET is_published=0, is_archived=1 WHERE id=?`, [id]);
      return res.json({ message: 'Record archived (history preserved)' });
    }
    const [result] = await pool.query(`DELETE FROM research_papers WHERE id = ?`, [id]);
    if (result.affectedRows === 0) throw ApiError.notFound('Record not found');
    res.json({ message: 'Record deleted successfully' });
  });

  const updatePositionStatus = asyncHandler(async (req, res) => {
    const listingId = Number.parseInt(req.params.id, 10);
    const positionId = Number.parseInt(req.params.positionId, 10);
    if (!Number.isInteger(listingId) || !Number.isInteger(positionId)) throw ApiError.badRequest('Invalid position reference');
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.query(`SELECT * FROM research_paper_positions WHERE id=? AND research_paper_id=? LIMIT 1 FOR UPDATE`, [positionId, listingId]);
      if (!rows.length) throw ApiError.notFound('Position not found');
      const position = rows[0];
      if (position.reserved_enquiry_id !== null || position.status === 'pending') {
        throw ApiError.conflict('An active enquiry is holding this position. Resolve that enquiry before changing availability.');
      }
      await connection.query(`UPDATE research_paper_positions SET status=? WHERE id=?`, [req.body.status, positionId]);
      await connection.commit();
      res.json({ data: { id: positionId, status: req.body.status, position_label: position.position_label, position_number: position.position_number, price: Number(position.price) }, message: req.body.status === 'available' ? 'Position is now available for enquiries' : 'Position marked as booked' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  });

  return { list, getOne, create, update, remove, updatePositionStatus };
}

// Backward-compatible export name used by routes
function createContentController(type) {
  if (type === 'book_chapter') return createBookChapterController();
  return createCategoryPublicationController();
}

module.exports = { createContentController, createBookChapterController, createCategoryPublicationController };
