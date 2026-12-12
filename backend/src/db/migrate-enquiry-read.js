const pool = require('../config/db');

async function columnExists(conn, table, column) {
  const [rows] = await conn.query(
    "SELECT COUNT(*) AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
    [table, column]
  );
  return Number(rows[0].c) > 0;
}

(async () => {
  const conn = await pool.getConnection();
  try {
    const has = await columnExists(conn, 'client_enquiries', 'is_read');
    if (!has) {
      await conn.query("ALTER TABLE client_enquiries ADD COLUMN is_read TINYINT(1) NOT NULL DEFAULT 0 AFTER status");
      await conn.query("CREATE INDEX idx_client_enquiries_is_read ON client_enquiries (is_read)");
      // Mark existing enquiries as read so they do not appear as new notifications after deployment.
      const [r] = await conn.query("UPDATE client_enquiries SET is_read = 1 WHERE is_read = 0");
      console.log('[migrate-enquiry-read] added is_read column and marked existing enquiries as read. rows=', r.affectedRows);
    } else {
      console.log('[migrate-enquiry-read] is_read already exists');
    }
  } finally {
    conn.release();
    await pool.end();
  }
})().catch(async (e) => { console.error(e); try { await pool.end(); } catch {} process.exit(1); });
