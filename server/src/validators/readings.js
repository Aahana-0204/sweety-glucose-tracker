const AppError = require('../utils/AppError');
const { validateDate } = require('../utils/dates');
const slots = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};
function validateReading(body) {
  const { reading_date, time_slot, glucose_value } = body || {};
  validateDate(reading_date);
  if (!Object.hasOwn(slots, time_slot))
    throw new AppError(400, 'Please select a valid time slot.');
  return {
    reading_date,
    time_slot,
    glucose_value: validateGlucoseValue(glucose_value),
  };
}
function validateGlucoseValue(value) {
  if (value === '' || value === undefined || value === null)
    throw new AppError(400, 'Please enter a glucose value.');
  if (
    !['string', 'number'].includes(typeof value) ||
    !/^\d+$/.test(String(value)) ||
    !Number.isInteger(Number(value)) ||
    Number(value) < 40 ||
    Number(value) > 600
  )
    throw new AppError(400, 'Value must be between 40 and 600 mg/dl.');
  return Number(value);
}
function positiveInteger(value, name, max = 2147483647) {
  if (
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) < 1 ||
    Number(value) > max
  )
    throw new AppError(400, `Invalid ${name}.`);
  return Number(value);
}
function duplicateMessage(slot) {
  return `You already have ${slot === 'morning_fasting' ? 'a' : 'an'} ${slots[slot]} reading for this date.`;
}
module.exports = {
  slots,
  validateReading,
  validateGlucoseValue,
  positiveInteger,
  duplicateMessage,
};
