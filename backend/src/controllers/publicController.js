const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  contentConfig,
  attachPositions,
  fetchPositionsForListings,
  publicListingShape,
  publicPaperShape,
  generateEnquiryCode,
} = require('../utils/content');

function parsePagination(query, defaultLimit = 12) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

async function listPublished(req, res, config, shape, options = {}) {
  const { page, limit, offset } = parsePagination(req.query);
  const { search = '', quartile = '', level = '', issue_type: issueType = '', category = '' } = req.query;

  const where = ['is_published = 1', '(is_archived = 0 OR is_archived IS NULL)'];
  const params = [];

  if (options.category) {
    where.push('category = ?');
    params.push(options.category);
  } else if (category && config.foreignKey === 'research_paper_id') {
    where.push('category = ?');
    params.push(String(category).trim());
  }

  if (String(search).trim()) {
    if (config.foreignKey === 'book_chapter_id') {
      where.push('(title LIKE ? OR book_name LIKE ? OR publisher_name LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    } else {
      where.push('(title LIKE ? OR target_journal LIKE ? OR publisher_name LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    }
  }

  const levelColumn = config.foreignKey === 'book_chapter_id' ? 'indexing' : 'publication_level';
  if (level && String(level).trim()) {
    where.push(`${levelColumn} LIKE ?`);
    params.push(`%${String(level).trim()}%`);
  }

  if (quartile && ['Q1', 'Q2', 'Q3', 'Q4'].includes(quartile)) {
    where.push('quartile = ?');
    params.push(quartile);
  }

  if (config.foreignKey === 'research_paper_id' && ['Special Issue', 'Regular Issue'].includes(issueType)) {
    where.push('issue_type = ?');
    params.push(issueType);
  }

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM ${config.listingTable} ${whereSql}`, params);
  const [rows] = await pool.query(
    `SELECT * FROM ${config.listingTable} ${whereSql}
     ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const positions = await fetchPositionsForListings(pool, config, rows.map((row) => row.id));
  const data = attachPositions(rows.map(shape), positions);
  res.json({ data, meta: { total: Number(countRow.total), page, limit, pages: Math.max(1, Math.ceil(Number(countRow.total) / limit)) } });
}

const getSettings = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT setting_key, setting_value, setting_group FROM website_settings ORDER BY setting_group, setting_key');
  const settings = {};
  for (const row of rows) settings[row.setting_key] = row.setting_value ?? '';
  res.json({ data: settings });
});

const listBookChapters = asyncHandler(async (req, res) => {
  const config = contentConfig('book_chapter');
  await listPublished(req, res, config, publicListingShape);
});

const listResearchPapers = asyncHandler(async (req, res) => {
  const config = contentConfig('research_paper');
  await listPublished(req, res, config, publicPaperShape);
});

const listCategoryPublications = asyncHandler(async (req, res) => {
  const config = contentConfig('research_paper');
  const category = String(req.params.category || req.query.category || '').trim();
  if (!category) throw ApiError.badRequest('Category is required');
  await listPublished(req, res, config, publicPaperShape, { category });
});

const getBookChapter = asyncHandler(async (req, res) => {
  const config = contentConfig('book_chapter');
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid chapter id');
  const [rows] = await pool.query('SELECT * FROM book_chapters WHERE id = ? AND is_published = 1 AND (is_archived = 0 OR is_archived IS NULL) LIMIT 1', [id]);
  if (!rows.length) throw ApiError.notFound('This book chapter is not available');
  const positions = await fetchPositionsForListings(pool, config, [id]);
  const [listing] = attachPositions([publicListingShape(rows[0])], positions);
  res.json({ data: listing });
});

const getResearchPaper = asyncHandler(async (req, res) => {
  const config = contentConfig('research_paper');
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid publication id');
  const [rows] = await pool.query('SELECT * FROM research_papers WHERE id = ? AND is_published = 1 AND (is_archived = 0 OR is_archived IS NULL) LIMIT 1', [id]);
  if (!rows.length) throw ApiError.notFound('This publication is not available');
  const positions = await fetchPositionsForListings(pool, config, [id]);
  const [paper] = attachPositions([publicPaperShape(rows[0])], positions);
  res.json({ data: paper });
});

const getCategoryPublication = asyncHandler(async (req, res) => {
  const config = contentConfig('research_paper');
  const category = String(req.params.category || '').trim();
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid publication id');
  const params = [id];
  let sql = 'SELECT * FROM research_papers WHERE id = ? AND is_published = 1 AND (is_archived = 0 OR is_archived IS NULL)';
  if (category) { sql += ' AND category = ?'; params.push(category); }
  sql += ' LIMIT 1';
  const [rows] = await pool.query(sql, params);
  if (!rows.length) throw ApiError.notFound('This publication is not available');
  const positions = await fetchPositionsForListings(pool, config, [id]);
  const [paper] = attachPositions([publicPaperShape(rows[0])], positions);
  res.json({ data: paper });
});

const getSummary = asyncHandler(async (req, res) => {
  const chapterConfig = contentConfig('book_chapter');
  const paperConfig = contentConfig('research_paper');

  const [[stats]] = await pool.query(
    `SELECT
      (SELECT COUNT(*) FROM book_chapters WHERE is_published = 1 AND (is_archived = 0 OR is_archived IS NULL)) AS total_chapters,
      (SELECT COUNT(*) FROM research_papers WHERE is_published = 1 AND (is_archived = 0 OR is_archived IS NULL)) AS total_papers,
      (SELECT COUNT(*) FROM book_chapter_positions p JOIN book_chapters c ON c.id = p.book_chapter_id WHERE c.is_published = 1 AND (c.is_archived = 0 OR c.is_archived IS NULL) AND p.status = 'available') +
      (SELECT COUNT(*) FROM research_paper_positions p JOIN research_papers r ON r.id = p.research_paper_id WHERE r.is_published = 1 AND (r.is_archived = 0 OR r.is_archived IS NULL) AND p.status = 'available') AS available_positions,
      (SELECT COUNT(*) FROM book_chapter_positions p JOIN book_chapters c ON c.id = p.book_chapter_id WHERE c.is_published = 1 AND (c.is_archived = 0 OR c.is_archived IS NULL) AND p.status = 'booked') +
      (SELECT COUNT(*) FROM research_paper_positions p JOIN research_papers r ON r.id = p.research_paper_id WHERE r.is_published = 1 AND (r.is_archived = 0 OR r.is_archived IS NULL) AND p.status = 'booked') AS booked_positions,
      (SELECT COUNT(*) FROM book_chapter_positions p JOIN book_chapters c ON c.id = p.book_chapter_id WHERE c.is_published = 1 AND (c.is_archived = 0 OR c.is_archived IS NULL)) AS book_chapter_total_positions,
      (SELECT COUNT(*) FROM book_chapter_positions p JOIN book_chapters c ON c.id = p.book_chapter_id WHERE c.is_published = 1 AND (c.is_archived = 0 OR c.is_archived IS NULL) AND p.status = 'available' AND p.reserved_enquiry_id IS NULL) AS book_chapter_open_positions,
      (SELECT COUNT(*) FROM research_paper_positions p JOIN research_papers r ON r.id = p.research_paper_id WHERE r.is_published = 1 AND (r.is_archived = 0 OR r.is_archived IS NULL)) AS research_paper_total_positions,
      (SELECT COUNT(*) FROM research_paper_positions p JOIN research_papers r ON r.id = p.research_paper_id WHERE r.is_published = 1 AND (r.is_archived = 0 OR r.is_archived IS NULL) AND p.status = 'available' AND p.reserved_enquiry_id IS NULL) AS research_paper_open_positions`
  );

  const [chapterRows] = await pool.query(`SELECT * FROM book_chapters WHERE is_published = 1 AND (is_archived = 0 OR is_archived IS NULL) ORDER BY sort_order ASC, created_at DESC LIMIT 4`);
  const [paperRows] = await pool.query(`SELECT * FROM research_papers WHERE is_published = 1 AND (is_archived = 0 OR is_archived IS NULL) ORDER BY sort_order ASC, created_at DESC LIMIT 4`);
  const chapterPositions = await fetchPositionsForListings(pool, chapterConfig, chapterRows.map((row) => row.id));
  const paperPositions = await fetchPositionsForListings(pool, paperConfig, paperRows.map((row) => row.id));

  res.json({
    data: {
      stats: {
        total_chapters: Number(stats.total_chapters),
        total_papers: Number(stats.total_papers),
        available_positions: Number(stats.available_positions),
        booked_positions: Number(stats.booked_positions),
        book_chapter_total_positions: Number(stats.book_chapter_total_positions),
        book_chapter_open_positions: Number(stats.book_chapter_open_positions),
        research_paper_total_positions: Number(stats.research_paper_total_positions),
        research_paper_open_positions: Number(stats.research_paper_open_positions),
      },
      chapters: attachPositions(chapterRows.map(publicListingShape), chapterPositions),
      papers: attachPositions(paperRows.map(publicPaperShape), paperPositions),
    },
  });
});

const createEnquiry = asyncHandler(async (req, res) => {
  const payload = req.body;
  const config = contentConfig(payload.publication_type);
  const isChapter = payload.publication_type === 'book_chapter';

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const subtitleColumn = isChapter ? 'book_name' : 'target_journal';
    const [listings] = await connection.query(
      `SELECT id, title, ${subtitleColumn} AS subtitle FROM ${config.listingTable} WHERE id = ? AND is_published = 1 AND (is_archived = 0 OR is_archived IS NULL) LIMIT 1`,
      [payload.listing_id]
    );
    if (!listings.length) throw ApiError.notFound('The selected publication is no longer available');
    const listing = listings[0];

    const [positions] = await connection.query(
      `SELECT id, position_number, position_label, price, status FROM ${config.positionsTable} WHERE id = ? AND ${config.foreignKey} = ? LIMIT 1 FOR UPDATE`,
      [payload.position_id, payload.listing_id]
    );
    if (!positions.length) throw ApiError.badRequest('The selected author position does not belong to this publication');
    const position = positions[0];
    if (position.status !== 'available') {
      throw ApiError.conflict('This author position has just been reserved by another applicant. Please choose another available position.');
    }

    const lockKey = `${config.lockPrefix}:${position.id}`;
    let enquiryId = null;
    let enquiryCode = '';
    for (let attempt = 0; attempt < 5 && !enquiryId; attempt += 1) {
      enquiryCode = generateEnquiryCode();
      try {
        const [result] = await connection.query(
          `INSERT INTO client_enquiries
            (enquiry_code, publication_type, book_chapter_id, research_paper_id,
             book_chapter_position_id, research_paper_position_id, position_lock_key,
             title_snapshot, subtitle_snapshot, position_label, position_number, price_at_enquiry,
             full_name, email, mobile, whatsapp, college, department, designation,
             additional_requirements, status, is_read)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)`,
          [enquiryCode, payload.publication_type, isChapter ? payload.listing_id : null, isChapter ? null : payload.listing_id,
            isChapter ? position.id : null, isChapter ? null : position.id, lockKey, listing.title, listing.subtitle || '',
            position.position_label, position.position_number, Number(position.price), payload.full_name, payload.email, payload.mobile,
            payload.whatsapp, payload.college, payload.department, payload.designation, payload.additional_requirements || null]
        );
        enquiryId = result.insertId;
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY' && /uq_client_enquiries_code/i.test(error.message)) continue;
        throw error;
      }
    }
    if (!enquiryId) throw new ApiError(500, 'Could not generate an enquiry reference. Please try again.');

    const [positionUpdate] = await connection.query(
      `UPDATE ${config.positionsTable} SET status = 'pending', reserved_enquiry_id = ? WHERE id = ? AND status = 'available'`,
      [enquiryId, position.id]
    );
    if (positionUpdate.affectedRows !== 1) throw ApiError.conflict('This author position has just been reserved by another applicant. Please choose another available position.');

    await connection.query(`INSERT INTO enquiry_status_history (enquiry_id, from_status, to_status, note) VALUES (?, NULL, 'pending', ?)`, [enquiryId, 'Enquiry submitted through the public website']);
    await connection.commit();

    res.status(201).json({ data: { enquiry_code: enquiryCode, status: 'pending', publication_type: payload.publication_type, title: listing.title, position_label: position.position_label, price: Number(position.price) }, message: 'Your enquiry has been submitted successfully' });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY' && /position_lock/i.test(error.message)) {
      throw ApiError.conflict('This author position has just been reserved by another applicant. Please choose another available position.');
    }
    throw error;
  } finally {
    connection.release();
  }
});

const getEnquiryStatus = asyncHandler(async (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!/^APB-\d{6}-\d{4}$/.test(code)) throw ApiError.badRequest('Invalid enquiry reference');
  const [rows] = await pool.query(
    `SELECT enquiry_code, publication_type, title_snapshot, position_label, price_at_enquiry, status, created_at, updated_at
     FROM client_enquiries WHERE enquiry_code = ? LIMIT 1`,
    [code]
  );
  if (!rows.length) throw ApiError.notFound('No enquiry was found for this reference');
  res.json({ data: rows[0] });
});

const createContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const [result] = await pool.query(`INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)`, [name, email, phone || null, subject, message]);
  res.status(201).json({ data: { id: result.insertId }, message: 'Thank you. Our team will respond within one business day.' });
});

module.exports = { getSettings, listBookChapters, listResearchPapers, listCategoryPublications, getBookChapter, getResearchPaper, getCategoryPublication, getSummary, createEnquiry, getEnquiryStatus, createContactMessage };
