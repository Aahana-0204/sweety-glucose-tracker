const service = require('../services/reportService');
const { today } = require('../utils/dates');
exports.get = async (req, res) =>
  res.json({
    success: true,
    data: await service.report(
      req.user.id,
      req.params.type,
      req.query.date ?? today(),
    ),
  });
