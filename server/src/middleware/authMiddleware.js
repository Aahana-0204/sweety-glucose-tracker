const jwt = require('jsonwebtoken');
const config = require('../config/env');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
async function requireAuth(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies.sweety_session, config.jwtSecret, {
      algorithms: ['HS256'],
      issuer: 'sweety',
      audience: 'sweety-web',
    });
  } catch {
    return next(new AppError(401, 'Please log in to continue.'));
  }
  const { rows } = await pool.query(
    'SELECT id,name,email,created_at,updated_at,session_version FROM users WHERE id=$1',
    [payload.sub],
  );
  if (!rows[0]) throw new AppError(401, 'Please log in to continue.');
  if ((payload.version ?? 0) !== rows[0].session_version)
    throw new AppError(401, 'Your session has expired. Please log in again.');
  const { session_version: _version, ...user } = rows[0];
  req.user = user;
  next();
}
module.exports = requireAuth;
