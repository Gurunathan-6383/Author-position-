const app = require('./app');
const env = require('./config/env');
const pool = require('./config/db');
const { initializeDatabase } = require('./db/init');

let server;

async function start() {
  try {
    console.log('[boot] Initializing database…');
    await initializeDatabase();
  } catch (error) {
    console.error('\n[boot] Could not initialise the database.');
    console.error('[boot] Confirm XAMPP MySQL is running and check backend/.env credentials.');
    console.error(error.message);
    process.exit(1);
  }

  server = app.listen(env.port, () => {
    console.log('');
    console.log('  Author Position Booking API');
    console.log(`  Environment : ${env.nodeEnv}`);
    console.log(`  API base    : http://localhost:${env.port}/api`);
    console.log(`  Health      : http://localhost:${env.port}/api/health`);
    console.log(`  Database    : ${env.db.database} @ ${env.db.host}:${env.db.port}`);
    console.log('');
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[boot] Port ${env.port} is already in use. Stop the other process or change PORT in backend/.env.`);
    } else {
      console.error('[boot] Server error:', error);
    }
    process.exit(1);
  });
}

async function shutdown(signal) {
  console.log(`\n[shutdown] Received ${signal}. Closing connections…`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await pool.end().catch(() => {});
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
