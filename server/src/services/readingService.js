const pool = require('../config/db');
const AppError = require('../utils/AppError');
const { duplicateMessage } = require('../validators/readings');
const slotOrder =
  "CASE time_slot WHEN 'morning_fasting' THEN 1 WHEN 'after_breakfast' THEN 2 WHEN 'after_lunch' THEN 3 ELSE 4 END";
async function list(userId, { date, slot, value, page, limit }) {
  const values = [userId, date || null, slot || null, value ?? null];
  const where =
    'user_id=$1 AND ($2::date IS NULL OR reading_date=$2::date) AND ($3::text IS NULL OR time_slot=$3) AND ($4::int IS NULL OR glucose_value=$4)';
  const count = await pool.query(
    `SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`,
    values,
  );
  const { rows } = await pool.query(
    `SELECT * FROM readings WHERE ${where} ORDER BY reading_date DESC, ${slotOrder} LIMIT $5 OFFSET $6`,
    [...values, limit, (page - 1) * limit],
  );
  return {
    readings: rows,
    pagination: {
      page,
      limit,
      total: count.rows[0].total,
      totalPages: Math.ceil(count.rows[0].total / limit),
    },
  };
}
async function get(userId, id, connection = pool) {
  const { rows } = await connection.query(
    'SELECT * FROM readings WHERE id=$1 AND user_id=$2',
    [id, userId],
  );
  if (!rows[0]) throw new AppError(404, 'Reading not found.');
  return rows[0];
}
async function save(userId, reading, id) {
  const connection = await pool.connect();
  const { reading_date, time_slot, glucose_value } = reading;
  try {
    await connection.query('BEGIN');
    // Serialize changes for this user; the UNIQUE constraint also guards direct SQL writes.
    await connection.query('SELECT id FROM users WHERE id=$1 FOR UPDATE', [
      userId,
    ]);
    if (id) await get(userId, id, connection);
    const { rows } = await connection.query(
      'SELECT id,time_slot FROM readings WHERE user_id=$1 AND reading_date=$2 AND ($3::int IS NULL OR id<>$3)',
      [userId, reading_date, id || null],
    );
    if (rows.length >= 4)
      throw new AppError(409, 'You can add only 4 readings per day.');
    if (rows.some((row) => row.time_slot === time_slot))
      throw new AppError(409, duplicateMessage(time_slot));
    const result = id
      ? await connection.query(
          'UPDATE readings SET reading_date=$1,time_slot=$2,glucose_value=$3 WHERE id=$4 AND user_id=$5 RETURNING *',
          [reading_date, time_slot, glucose_value, id, userId],
        )
      : await connection.query(
          'INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES($1,$2,$3,$4) RETURNING *',
          [userId, reading_date, time_slot, glucose_value],
        );
    await connection.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await connection.query('ROLLBACK');
    if (error.code === '23505')
      throw new AppError(409, duplicateMessage(time_slot));
    throw error;
  } finally {
    connection.release();
  }
}
async function remove(userId, id) {
  const { rowCount } = await pool.query(
    'DELETE FROM readings WHERE id=$1 AND user_id=$2',
    [id, userId],
  );
  if (!rowCount) throw new AppError(404, 'Reading not found.');
}
module.exports = { list, get, save, remove, slotOrder };
