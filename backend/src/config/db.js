const mysql = require('mysql2/promise');
const env = require('./env');

const poolOptions = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: env.db.connectionLimit,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: false,
  timezone: 'local',
  decimalNumbers: true,
};

if (env.db.ssl) {
  poolOptions.ssl = env.db.ssl;
}

const pool = mysql.createPool(poolOptions);

module.exports = pool;
