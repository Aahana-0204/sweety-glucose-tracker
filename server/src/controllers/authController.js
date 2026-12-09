const jwt = require('jsonwebtoken');
const config = require('../config/env');
const service = require('../services/authService');
const { credentials, accountChanges } = require('../validators/auth');
const cookieOptions = {
  httpOnly: true,
  secure: config.production,
  sameSite: 'lax',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
};
function session(res, user, status, message) {
  const token = jwt.sign(
    { version: user.session_version ?? 0 },
    config.jwtSecret,
    {
      algorithm: 'HS256',
      subject: String(user.id),
      expiresIn: '8h',
      issuer: 'sweety',
      audience: 'sweety-web',
    },
  );
  res
    .cookie('sweety_session', token, cookieOptions)
    .status(status)
    .json({
      success: true,
      message,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    });
}
exports.register = async (req, res) =>
  session(
    res,
    await service.register(credentials(req.body, true)),
    201,
    'Account created successfully.',
  );
exports.login = async (req, res) =>
  session(
    res,
    await service.login(credentials(req.body)),
    200,
    'Welcome back.',
  );
exports.me = (req, res) => res.json({ success: true, data: req.user });
exports.update = async (req, res) =>
  session(
    res,
    await service.updateAccount(req.user.id, accountChanges(req.body)),
    200,
    'Account updated successfully.',
  );
exports.logout = (req, res) => {
  const { maxAge: _maxAge, ...options } = cookieOptions;
  res
    .clearCookie('sweety_session', options)
    .json({ success: true, message: 'Logged out successfully.' });
};
