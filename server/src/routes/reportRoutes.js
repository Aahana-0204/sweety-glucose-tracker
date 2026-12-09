const router = require('express').Router();
router.use(require('../middleware/authMiddleware'));
router.get('/:type', require('../controllers/reportController').get);
module.exports = router;
