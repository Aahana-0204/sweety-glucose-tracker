const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const controller = require('../controllers/authController');
const requireAuth = require('../middleware/authMiddleware');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again later.',
  },
});
router.post('/register', limiter, controller.register);
router.post('/login', limiter, controller.login);
router.post('/logout', controller.logout);
router.get('/me', requireAuth, controller.me);
router.patch('/me', requireAuth, limiter, controller.update);
module.exports = router;
