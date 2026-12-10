const mysql = require('mysql2/promise');
const env = require('../config/env');
const pool = require('../config/db');
const { TABLES } = require('./schema');
const { seedSettings, seedAdmin, seedDemoContent } = require('./seed');

async function createDatabaseIfNeeded() {
  const connOptions = {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    charset: 'utf8mb4',
  };
  if (env.db.ssl) {
    connOptions.ssl = env.db.ssl;
  }
  const connection = await mysql.createConnection(connOptions);
  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.database}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await connection.end();
  }
}

async function initializeDatabase() {
  await createDatabaseIfNeeded();

  const connection = await pool.getConnection();
  try {
    for (const ddl of TABLES) {
      await connection.query(ddl);
    }
    await seedSettings(connection);
    await seedAdmin(connection);
    if (env.seedDemoData) {
      await seedDemoContent(connection);
    }
    // eslint-disable-next-line no-console
    console.log(`[db] Schema ready in database "${env.db.database}"`);
  } finally {
    connection.release();
  }
}

if (require.main === module) {
  initializeDatabase()
    .then(async () => {
      // eslint-disable-next-line no-console
      console.log('[db] Initialization complete');
      await pool.end();
      process.exit(0);
    })
    .catch(async (error) => {
      // eslint-disable-next-line no-console
      console.error('[db] Initialization failed:', error);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
