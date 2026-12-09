const router = require('express').Router();
const controller = require('../controllers/readingController');
router.use(require('../middleware/authMiddleware'));
router.route('/').get(controller.list).post(controller.create);
router
  .route('/:id')
  .get(controller.get)
  .put(controller.update)
  .delete(controller.remove);
module.exports = router;
