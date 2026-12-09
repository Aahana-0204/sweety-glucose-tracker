const AppError = require('../utils/AppError');
function credentials(body, registration = false) {
  const { email, password, name } = body || {};
  if (
    typeof email !== 'string' ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  )
    throw new AppError(400, 'Please enter a valid email address.');
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > 72
  )
    throw new AppError(
      400,
      'Password must be at least 8 characters and no more than 72 UTF-8 bytes.',
    );
  if (
    registration &&
    (typeof name !== 'string' || !name.trim() || name.trim().length > 100)
  )
    throw new AppError(400, 'Please enter a name of 1–100 characters.');
  return {
    email: email.trim().toLowerCase(),
    password,
    name: registration ? name.trim() : undefined,
  };
}
function accountChanges(body) {
  const { name, email, current_password, new_password } = body || {};
  const normalized = credentials(
    { name, email, password: current_password },
    true,
  );
  if (new_password !== undefined && new_password !== '')
    credentials({ email, password: new_password });
  return {
    name: normalized.name,
    email: normalized.email,
    current_password,
    new_password: new_password || '',
  };
}
module.exports = { credentials, accountChanges };
