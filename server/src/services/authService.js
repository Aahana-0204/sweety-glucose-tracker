const bcrypt = require('bcrypt');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
async function register({ name, email, password }) {
  const hash = await bcrypt.hash(password, 12);
  try {
    const { rows } = await pool.query(
      'INSERT INTO users(name, email, password_hash) VALUES($1,$2,$3) RETURNING id,name,email',
      [name, email, hash],
    );
    return rows[0];
  } catch (error) {
    if (error.code === '23505')
      throw new AppError(409, 'An account with this email already exists.');
    throw error;
  }
}
async function login({ email, password }) {
  const { rows } = await pool.query(
    'SELECT id,name,email,password_hash FROM users WHERE email=$1',
    [email],
  );
  // Run bcrypt even for an unknown email to reduce user enumeration through timing.
  const hash =
    rows[0]?.password_hash ||
    '$2b$12$ERAS/EvU22p4Yj1twBcs7OzdRE7tCKSN8/LZC6IwFs.r5m20XPK9W';
  const valid = await bcrypt.compare(password, hash);
  if (!rows[0] || !valid) throw new AppError(401, 'Invalid email or password.');
  const { id, name, email: normalizedEmail } = rows[0];
  return { id, name, email: normalizedEmail };
}
module.exports = { register, login };
