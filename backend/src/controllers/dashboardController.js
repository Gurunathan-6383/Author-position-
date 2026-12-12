const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

const overview = asyncHandler(async (req, res) => {
  const [[contentCounts]] = await pool.query(
    `SELECT
      (SELECT COUNT(*) FROM book_chapters WHERE (is_archived = 0 OR is_archived IS NULL)) AS total_chapters,
      (SELECT COUNT(*) FROM research_papers WHERE (is_archived = 0 OR is_archived IS NULL)) AS total_publications,
      (SELECT COUNT(*) FROM research_papers WHERE category='journal_publication' AND (is_archived = 0 OR is_archived IS NULL)) AS total_journals,
      (SELECT COUNT(*) FROM research_papers WHERE category='book_isbn_publication' AND (is_archived = 0 OR is_archived IS NULL)) AS total_book_isbn,
      (SELECT COUNT(*) FROM research_papers WHERE category='conference_publication' AND (is_archived = 0 OR is_archived IS NULL)) AS total_conference,
      (SELECT COUNT(*) FROM research_papers WHERE category='patent' AND (is_archived = 0 OR is_archived IS NULL)) AS total_patents`
  );

  const [positionRows] = await pool.query(
    `SELECT p.status, COUNT(*) AS total FROM book_chapter_positions p JOIN book_chapters c ON c.id=p.book_chapter_id WHERE (c.is_archived = 0 OR c.is_archived IS NULL) GROUP BY p.status
     UNION ALL
     SELECT p.status, COUNT(*) AS total FROM research_paper_positions p JOIN research_papers r ON r.id=p.research_paper_id WHERE (r.is_archived = 0 OR r.is_archived IS NULL) GROUP BY p.status`
  );

  const positionCounts = { available: 0, pending: 0, booked: 0, total: 0 };
  for (const row of positionRows) {
    positionCounts[row.status] = (positionCounts[row.status] || 0) + Number(row.total);
    positionCounts.total += Number(row.total);
  }

  const [enquiryStatusRows] = await pool.query(`SELECT status, COUNT(*) AS total FROM client_enquiries GROUP BY status`);
  const enquiryCounts = { pending: 0, approved: 0, rejected: 0, booked: 0, total: 0 };
  for (const row of enquiryStatusRows) {
    enquiryCounts[row.status] = Number(row.total);
    enquiryCounts.total += Number(row.total);
  }

  const [[messageCounts]] = await pool.query(`SELECT COUNT(*) AS total, COALESCE(SUM(status = 'new'), 0) AS unread FROM contact_messages`);

  const [recentEnquiries] = await pool.query(
    `SELECT id, enquiry_code, full_name, email, mobile, publication_type, title_snapshot,
            position_label, price_at_enquiry, status, created_at
     FROM client_enquiries ORDER BY created_at DESC, id DESC LIMIT 8`
  );

  const [recentMessages] = await pool.query(
    `SELECT id, name, email, subject, status, created_at
     FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 5`
  );

  const [monthlyRows] = await pool.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS total
     FROM client_enquiries
     WHERE created_at >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 5 MONTH)
     GROUP BY month ORDER BY month ASC`
  );
  const monthlyMap = new Map(monthlyRows.map((row) => [row.month, Number(row.total)]));
  const monthly = [];
  const cursor = new Date();
  cursor.setDate(1);
  cursor.setMonth(cursor.getMonth() - 5);
  for (let i = 0; i < 6; i += 1) {
    const key = monthKey(cursor);
    monthly.push({ month: key, label: cursor.toLocaleString('en-IN', { month: 'short' }), total: monthlyMap.get(key) || 0 });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  const occupancyRate = positionCounts.total > 0 ? Math.round(((positionCounts.booked + positionCounts.pending) / positionCounts.total) * 100) : 0;

  res.json({
    data: {
      stats: {
        total_chapters: Number(contentCounts.total_chapters),
        total_papers: Number(contentCounts.total_publications), // backward compat
        total_publications: Number(contentCounts.total_publications),
        total_journals: Number(contentCounts.total_journals),
        total_book_isbn: Number(contentCounts.total_book_isbn),
        total_conference: Number(contentCounts.total_conference),
        total_patents: Number(contentCounts.total_patents),
        total_positions: positionCounts.total,
        available_positions: positionCounts.available,
        pending_positions: positionCounts.pending,
        booked_positions: positionCounts.booked,
        pending_enquiries: enquiryCounts.pending,
        approved_enquiries: enquiryCounts.approved,
        rejected_enquiries: enquiryCounts.rejected,
        booked_enquiries: enquiryCounts.booked,
        total_enquiries: enquiryCounts.total,
        total_messages: Number(messageCounts.total),
        unread_messages: Number(messageCounts.unread),
        occupancy_rate: occupancyRate,
      },
      monthly,
      recent_enquiries: recentEnquiries,
      recent_messages: recentMessages,
    },
  });
});

module.exports = { overview, getStats: overview };
