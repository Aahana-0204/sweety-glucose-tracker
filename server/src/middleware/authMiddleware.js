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
    'SELECT id,name,email FROM users WHERE id=$1',
    [payload.sub],
  );
  if (!rows[0]) throw new AppError(401, 'Please log in to continue.');
  req.user = rows[0];
  next();
}
module.exports = requireAuth;
