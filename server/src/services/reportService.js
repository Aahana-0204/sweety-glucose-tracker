const pool = require('../config/db');
const { reportPeriod } = require('../utils/dates');
const { slotOrder } = require('./readingService');
async function report(userId, type, date) {
  const period = reportPeriod(type, date);
  // One statement gives aggregates and detail rows the same database snapshot.
  const { rows } = await pool.query(
    `WITH selected AS (
    SELECT * FROM readings WHERE user_id=$1 AND reading_date BETWEEN $2::date AND $3::date
  ) SELECT MAX(glucose_value)::int AS highest, MIN(glucose_value)::int AS lowest,
    ROUND(AVG(glucose_value),1)::float AS average, COUNT(*)::int AS count,
    COALESCE((SELECT json_agg(ordered) FROM (
      SELECT id,reading_date::text,time_slot,glucose_value FROM selected ORDER BY reading_date, ${slotOrder}
    ) ordered), '[]'::json) AS readings FROM selected`,
    [userId, period.start, period.end],
  );
  return { type, date, period, ...rows[0] };
}
module.exports = { report };
