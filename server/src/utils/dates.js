const AppError = require('./AppError');
function today() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
function validateDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < '1900-01-01'
  )
    throw new AppError(400, 'Please select a valid date.');
  const parsed = new Date(`${value}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  )
    throw new AppError(400, 'Please select a valid date.');
  if (value > today()) throw new AppError(400, 'Date cannot be in the future.');
  return value;
}
function reportPeriod(type, date) {
  validateDate(date);
  if (type === 'daily') return { start: date, end: date };
  if (type === 'month-to-date')
    return { start: `${date.slice(0, 7)}-01`, end: date };
  if (type !== 'monthly') throw new AppError(404, 'Report not found.');
  const last = new Date(`${date.slice(0, 7)}-01T00:00:00Z`);
  last.setUTCDate(0);
  const end = last.toISOString().slice(0, 10);
  return { start: `${end.slice(0, 7)}-01`, end };
}
module.exports = { today, validateDate, reportPeriod };
