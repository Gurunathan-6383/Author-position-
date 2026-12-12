/**
 * Safe v2 migration:
 * - Adds additive columns for Book Chapter (Scopus Index) management
 * - Adds category/flexible columns for other publication categories (stored in research_papers table)
 * - Adds is_archived to listing tables
 * - Archives existing catalogue records so public/admin listings start fresh
 *   (records with no enquiry references are deleted; referenced ones are archived+unpublished)
 * - Preserves admins, enquiries, booking history, contact messages, settings, FKs, auto-increment IDs
 *
 * Usage: node src/db/migrate-v2.js
 */
const pool = require('../config/db');

async function columnExists(conn, table, column) {
  const [rows] = await conn.query(
    `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return Number(rows[0].n) > 0;
}

async function addColumnIfMissing(conn, table, column, ddl) {
  if (await columnExists(conn, table, column)) {
    console.log(`[migrate-v2] ${table}.${column} already exists`);
    return;
  }
  await conn.query(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  console.log(`[migrate-v2] added ${table}.${column}`);
}

async function ensureIndex(conn, table, indexName, ddl) {
  const [rows] = await conn.query(
    `SELECT COUNT(*) AS n FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?`,
    [table, indexName]
  );
  if (Number(rows[0].n) > 0) return;
  await conn.query(`ALTER TABLE ${table} ADD ${ddl}`);
  console.log(`[migrate-v2] added index ${indexName} on ${table}`);
}

async function archiveOldCatalogue(conn) {
  // Book chapters
  const [chapters] = await conn.query('SELECT id, title, is_archived FROM book_chapters');
  let archived = 0;
  let deleted = 0;
  for (const row of chapters) {
    if (row.is_archived) continue;
    const [[refs]] = await conn.query(
      `SELECT
         (SELECT COUNT(*) FROM client_enquiries WHERE book_chapter_id = ?) AS enquiries,
         (SELECT COUNT(*) FROM book_chapter_positions WHERE book_chapter_id = ? AND reserved_enquiry_id IS NOT NULL) AS reserved`,
      [row.id, row.id]
    );
    const hasRefs = Number(refs.enquiries) > 0 || Number(refs.reserved) > 0;
    if (hasRefs) {
      await conn.query(
        `UPDATE book_chapters SET is_published = 0, is_archived = 1, title = CASE WHEN title LIKE '[Archived] %' THEN title ELSE CONCAT('[Archived] ', title) END WHERE id = ?`,
        [row.id]
      );
      archived += 1;
    } else {
      await conn.query('DELETE FROM book_chapters WHERE id = ?', [row.id]);
      deleted += 1;
    }
  }
  console.log(`[migrate-v2] book_chapters: ${archived} archived (had history), ${deleted} deleted (no references)`);

  // Research papers (generic category publications)
  const [papers] = await conn.query('SELECT id, title, is_archived FROM research_papers');
  let archivedP = 0;
  let deletedP = 0;
  for (const row of papers) {
    if (row.is_archived) continue;
    const [[refs]] = await conn.query(
      `SELECT
         (SELECT COUNT(*) FROM client_enquiries WHERE research_paper_id = ?) AS enquiries,
         (SELECT COUNT(*) FROM research_paper_positions WHERE research_paper_id = ? AND reserved_enquiry_id IS NOT NULL) AS reserved`,
      [row.id, row.id]
    );
    const hasRefs = Number(refs.enquiries) > 0 || Number(refs.reserved) > 0;
    if (hasRefs) {
      await conn.query(
        `UPDATE research_papers SET is_published = 0, is_archived = 1, title = CASE WHEN title LIKE '[Archived] %' THEN title ELSE CONCAT('[Archived] ', title) END WHERE id = ?`,
        [row.id]
      );
      archivedP += 1;
    } else {
      await conn.query('DELETE FROM research_papers WHERE id = ?', [row.id]);
      deletedP += 1;
    }
  }
  console.log(`[migrate-v2] research_papers: ${archivedP} archived (had history), ${deletedP} deleted (no references)`);
}

async function main() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Book chapters: add fields required by spec
    await addColumnIfMissing(conn, 'book_chapters', 'publisher_name', "publisher_name VARCHAR(300) NULL AFTER title");
    await addColumnIfMissing(conn, 'book_chapters', 'indexing_duration', "indexing_duration VARCHAR(120) NULL AFTER publication_duration");
    await addColumnIfMissing(conn, 'book_chapters', 'authors_json', "authors_json JSON NULL AFTER description");
    await addColumnIfMissing(conn, 'book_chapters', 'is_archived', "is_archived TINYINT(1) NOT NULL DEFAULT 0 AFTER is_published");

    // Make book chapter position labels flexible
    await conn.query("ALTER TABLE book_chapter_positions MODIFY COLUMN position_label VARCHAR(120) NOT NULL");
    await conn.query("ALTER TABLE book_chapter_positions MODIFY COLUMN position_number SMALLINT UNSIGNED NOT NULL");
    console.log('[migrate-v2] relaxed book_chapter_positions label/number constraints');

    // Research papers table repurposed as generic category publications
    await addColumnIfMissing(conn, 'research_papers', 'category', "category VARCHAR(60) NOT NULL DEFAULT 'journal_publication' AFTER id");
    await addColumnIfMissing(conn, 'research_papers', 'publisher_name', "publisher_name VARCHAR(300) NULL AFTER title");
    await addColumnIfMissing(conn, 'research_papers', 'meta_json', "meta_json JSON NULL AFTER description");
    await addColumnIfMissing(conn, 'research_papers', 'authors_json', "authors_json JSON NULL AFTER meta_json");
    await addColumnIfMissing(conn, 'research_papers', 'is_archived', "is_archived TINYINT(1) NOT NULL DEFAULT 0 AFTER is_published");
    await ensureIndex(conn, 'research_papers', 'idx_research_papers_category', "INDEX idx_research_papers_category (category)");

    await conn.query("ALTER TABLE research_paper_positions MODIFY COLUMN position_label VARCHAR(120) NOT NULL");
    await conn.query("ALTER TABLE research_paper_positions MODIFY COLUMN position_number SMALLINT UNSIGNED NOT NULL");
    console.log('[migrate-v2] relaxed research_paper_positions label/number constraints');

    // Backfill publisher_name for book chapters from book_name where missing
    await conn.query("UPDATE book_chapters SET publisher_name = book_name WHERE (publisher_name IS NULL OR publisher_name = '') AND book_name IS NOT NULL AND book_name <> ''");

    // Archive old catalogue (fresh start) - safe
    await archiveOldCatalogue(conn);

    await conn.commit();
    console.log('[migrate-v2] done.');
  } catch (err) {
    await conn.rollback();
    console.error('[migrate-v2] failed, rolled back:', err.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

main();
