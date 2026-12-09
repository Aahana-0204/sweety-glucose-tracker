const bcrypt = require('bcrypt');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
async function register({ name, email, password }) {
  const hash = await bcrypt.hash(password, 12);
  try {
    const { rows } = await pool.query(
      'INSERT INTO users(name, email, password_hash) VALUES($1,$2,$3) RETURNING id,name,email,created_at,updated_at,session_version',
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
    'SELECT id,name,email,password_hash,created_at,updated_at,session_version FROM users WHERE email=$1',
    [email],
  );
  // Run bcrypt even for an unknown email to reduce user enumeration through timing.
  const hash =
    rows[0]?.password_hash ||
    '$2b$12$ERAS/EvU22p4Yj1twBcs7OzdRE7tCKSN8/LZC6IwFs.r5m20XPK9W';
  const valid = await bcrypt.compare(password, hash);
  if (!rows[0] || !valid) throw new AppError(401, 'Invalid email or password.');
  const { password_hash: _hash, ...user } = rows[0];
  return user;
}
async function updateAccount(userId, changes) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'SELECT * FROM users WHERE id=$1 FOR UPDATE',
      [userId],
    );
    const user = rows[0];
    if (
      !user ||
      !(await bcrypt.compare(changes.current_password, user.password_hash))
    )
      throw new AppError(403, 'Current password is incorrect.');
    if (
      user.email === 'demo@sweety.local' &&
      (changes.email !== user.email || changes.new_password)
    )
      throw new AppError(
        403,
        'The shared demo email and password cannot be changed. Create your own journal to manage personal credentials.',
      );
    const hash = changes.new_password
      ? await bcrypt.hash(changes.new_password, 12)
      : user.password_hash;
    const { rows: updated } = await client.query(
      'UPDATE users SET name=$1,email=$2,password_hash=$3,session_version=session_version+$4 WHERE id=$5 RETURNING id,name,email,created_at,updated_at,session_version',
      [changes.name, changes.email, hash, changes.new_password ? 1 : 0, userId],
    );
    await client.query('COMMIT');
    return updated[0];
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505')
      throw new AppError(409, 'An account with this email already exists.');
    throw error;
  } finally {
    client.release();
  }
}
module.exports = { register, login, updateAccount };
