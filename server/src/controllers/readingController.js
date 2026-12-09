const service = require('../services/readingService');
const {
  slots,
  validateReading,
  validateGlucoseValue,
  positiveInteger,
} = require('../validators/readings');
const AppError = require('../utils/AppError');
const { validateDate } = require('../utils/dates');
const id = (req) => positiveInteger(req.params.id, 'reading ID');
exports.list = async (req, res) => {
  const { date, slot } = req.query;
  if (date !== undefined) validateDate(date);
  if (slot !== undefined && !Object.hasOwn(slots, slot))
    throw new AppError(400, 'Please select a valid time slot.');
  const value =
    req.query.value === undefined
      ? undefined
      : validateGlucoseValue(req.query.value);
  const page = positiveInteger(req.query.page ?? 1, 'page', 1000000);
  const limit = positiveInteger(req.query.limit ?? 20, 'page size', 100);
  res.json({
    success: true,
    data: await service.list(req.user.id, { date, slot, value, page, limit }),
  });
};
exports.get = async (req, res) =>
  res.json({ success: true, data: await service.get(req.user.id, id(req)) });
exports.create = async (req, res) =>
  res.status(201).json({
    success: true,
    message: 'Reading added successfully.',
    data: await service.save(req.user.id, validateReading(req.body)),
  });
exports.update = async (req, res) =>
  res.json({
    success: true,
    message: 'Reading updated successfully.',
    data: await service.save(req.user.id, validateReading(req.body), id(req)),
  });
exports.remove = async (req, res) => {
  await service.remove(req.user.id, id(req));
  res.json({ success: true, message: 'Reading deleted successfully.' });
};
