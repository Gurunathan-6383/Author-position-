/**
 * One-off catalogue migration: replace the demo book chapters with the eight
 * IGI GLOBAL BOOK titles supplied by the editorial desk.
 *
 * Safety rules:
 *  - Runs inside a single transaction.
 *  - Research papers, enquiries, contact messages and settings are untouched.
 *  - Old chapters that are referenced by an enquiry (or hold a booked/pending
 *    position) are archived (unpublished) instead of deleted, so historical
 *    enquiries keep their foreign keys.
 *  - Old chapters with no references are deleted (positions cascade).
 *  - Re-running the script is safe: chapters are matched by exact title and
 *    positions by (chapter, position_number).
 *
 * Usage (from the backend directory):
 *   node src/db/migrate-book-chapters.js
 */

const pool = require('../config/db');

const PUBLISHER = 'IGI GLOBAL BOOK';
const POSITION_LABELS = ['1st Author', '2nd Author', '3rd Author', '4th Author', '5th Author'];

// sort_order keeps the S.No supplied by the client.
const NEW_CHAPTERS = [
  {
    sort: 2,
    title: 'Digital Twins for Environmental Modeling and Climate Risk Assessment',
    statuses: ['booked', 'booked', 'available', 'available', 'available'],
  },
  {
    sort: 4,
    title: 'Predictive AI Models for Extreme Weather Forecasting and Climate Risk Analytics',
    statuses: ['booked', 'available', 'available', 'available', 'available'],
  },
  {
    sort: 5,
    title: 'AI for Smart Agriculture, Precision Farming, and Climate Resilient Food Systems',
    statuses: ['booked', 'booked', 'available', 'available', 'available'],
  },
  {
    sort: 6,
    title: 'Artificial Intelligence for Water Resource Management and Hydrological Forecasting',
    statuses: ['booked', 'booked', 'available', 'available', 'available'],
  },
  {
    sort: 7,
    title: 'AI-Driven Renewable Energy Forecasting, Smart Grids, and Energy Optimization',
    statuses: ['booked', 'available', 'available', 'booked', 'booked'],
  },
  {
    sort: 8,
    title: 'Intelligent Waste Management and Circular Economy through Artificial Intelligence',
    statuses: ['booked', 'available', 'available', 'available', 'available'],
  },
  {
    sort: 9,
    title: 'AI Applications in Biodiversity Conservation and Ecosystem Intelligence',
    statuses: ['booked', 'available', 'available', 'booked', 'available'],
  },
  {
    sort: 10,
    title: 'Intelligent Models for Forest Monitoring, Wildfire Detection, and Land Use Management',
    statuses: ['booked', 'booked', 'available', 'available', 'available'],
  },
];

// Fields that are not part of the supplied data stay neutral and editable in admin.
const NEUTRAL_DETAILS = {
  indexing: 'Not specified',
  acceptance_duration: 'To be confirmed',
  publication_duration: 'To be confirmed',
  payment_terms: 'After Acceptance',
};

async function upsertChapter(conn, chapter) {
  const [existing] = await conn.query(
    'SELECT id, title FROM book_chapters WHERE title = ? LIMIT 1',
    [chapter.title]
  );

  let chapterId;
  if (existing.length) {
    chapterId = existing[0].id;
    await conn.query(
      `UPDATE book_chapters
       SET book_name = ?, indexing = ?, quartile = NULL,
           acceptance_duration = ?, publication_duration = ?, payment_terms = ?,
           is_published = 1, sort_order = ?
       WHERE id = ?`,
      [
        PUBLISHER,
        NEUTRAL_DETAILS.indexing,
        NEUTRAL_DETAILS.acceptance_duration,
        NEUTRAL_DETAILS.publication_duration,
        NEUTRAL_DETAILS.payment_terms,
        chapter.sort,
        chapterId,
      ]
    );
    console.log(`[migrate] updated existing chapter #${chapterId}: ${chapter.title}`);
  } else {
    const [result] = await conn.query(
      `INSERT INTO book_chapters
        (title, book_name, chapter_link, indexing, quartile,
         acceptance_duration, publication_duration, payment_terms, description,
         is_published, sort_order)
       VALUES (?, ?, NULL, ?, NULL, ?, ?, ?, NULL, 1, ?)`,
      [
        chapter.title,
        PUBLISHER,
        NEUTRAL_DETAILS.indexing,
        NEUTRAL_DETAILS.acceptance_duration,
        NEUTRAL_DETAILS.publication_duration,
        NEUTRAL_DETAILS.payment_terms,
        chapter.sort,
      ]
    );
    chapterId = result.insertId;
    console.log(`[migrate] inserted chapter #${chapterId}: ${chapter.title}`);
  }

  const [positions] = await conn.query(
    `SELECT id, position_number, status, reserved_enquiry_id
     FROM book_chapter_positions WHERE book_chapter_id = ?`,
    [chapterId]
  );
  const byNumber = new Map(positions.map((position) => [position.position_number, position]));

  for (let number = 1; number <= 5; number += 1) {
    const desiredStatus = chapter.statuses[number - 1];
    const label = POSITION_LABELS[number - 1];
    const current = byNumber.get(number);

    if (!current) {
      await conn.query(
        `INSERT INTO book_chapter_positions
          (book_chapter_id, position_number, position_label, price, status)
         VALUES (?, ?, ?, 0.00, ?)`,
        [chapterId, number, label, desiredStatus]
      );
      continue;
    }

    // Never override a live reservation created by a real enquiry.
    const locked = current.reserved_enquiry_id !== null || current.status === 'pending';
    const nextStatus = locked ? current.status : desiredStatus;
    await conn.query(
      'UPDATE book_chapter_positions SET position_label = ?, status = ? WHERE id = ?',
      [label, nextStatus, current.id]
    );
  }

  // Remove unexpected positions beyond the five author slots (only when free).
  for (const position of positions) {
    if (position.position_number > 5 && position.reserved_enquiry_id === null && position.status !== 'pending') {
      await conn.query('DELETE FROM book_chapter_positions WHERE id = ?', [position.id]);
    }
  }

  return chapterId;
}

async function main() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const chapterIds = [];
    for (const chapter of NEW_CHAPTERS) {
      chapterIds.push(await upsertChapter(connection, chapter));
    }

    const placeholders = chapterIds.map(() => '?').join(', ');
    const [oldChapters] = await connection.query(
      `SELECT id, title FROM book_chapters WHERE id NOT IN (${placeholders})`,
      chapterIds
    );

    let archived = 0;
    let removed = 0;

    for (const old of oldChapters) {
      const [[refs]] = await connection.query(
        `SELECT
           (SELECT COUNT(*) FROM client_enquiries WHERE book_chapter_id = ?) AS enquiries,
           (SELECT COUNT(*) FROM book_chapter_positions
              WHERE book_chapter_id = ? AND reserved_enquiry_id IS NOT NULL) AS reserved
        `,
        [old.id, old.id]
      );

      if (Number(refs.enquiries) > 0 || Number(refs.reserved) > 0) {
        const archivedTitle = old.title.startsWith('[Archived]') ? old.title : `[Archived] ${old.title}`;
        await connection.query(
          `UPDATE book_chapters
           SET title = ?, is_published = 0, sort_order = ?
           WHERE id = ?`,
          [archivedTitle, 9000 + old.id, old.id]
        );
        archived += 1;
        console.log(
          `[migrate] archived chapter #${old.id} (${refs.enquiries} enquiry refs, ${refs.reserved} reserved positions)`
        );
      } else {
        await connection.query('DELETE FROM book_chapters WHERE id = ?', [old.id]);
        removed += 1;
        console.log(`[migrate] deleted unreferenced chapter #${old.id}: ${old.title}`);
      }
    }

    await connection.commit();
    console.log(`[migrate] done. ${chapterIds.length} chapters upserted, ${archived} archived, ${removed} deleted.`);
  } catch (error) {
    await connection.rollback();
    console.error('[migrate] failed, transaction rolled back:', error.message);
    process.exitCode = 1;
  } finally {
    connection.release();
    await pool.end();
  }
}

main();
