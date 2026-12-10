const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { DEFAULT_SETTINGS } = require('../db/seed');

const KEY_GROUPS = new Map(DEFAULT_SETTINGS.map(([key, , group]) => [key, group]));

const getSettings = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT setting_key, setting_value, setting_group FROM website_settings ORDER BY setting_group, setting_key'
  );
  const settings = {};
  for (const row of rows) settings[row.setting_key] = row.setting_value ?? '';
  res.json({ data: settings });
});

const updateSettings = asyncHandler(async (req, res) => {
  const entries = Object.entries(req.body.settings);
  if (!entries.length) throw ApiError.badRequest('No settings were provided');

  for (const [key] of entries) {
    if (!/^[a-z0-9_]{1,80}$/i.test(key)) {
      throw ApiError.badRequest(`Invalid setting key: ${key}`);
    }
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const [key, value] of entries) {
      await connection.query(
        `INSERT INTO website_settings (setting_key, setting_value, setting_group)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value ?? '', KEY_GROUPS.get(key) || 'general']
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  const [rows] = await pool.query(
    'SELECT setting_key, setting_value FROM website_settings ORDER BY setting_key'
  );
  const settings = {};
  for (const row of rows) settings[row.setting_key] = row.setting_value ?? '';

  res.json({ data: settings, message: 'Website settings saved' });
});

module.exports = { getSettings, updateSettings };
