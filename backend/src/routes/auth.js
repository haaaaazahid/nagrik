const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');

const authExchangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' }
});
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/google', authExchangeLimiter, authController.googleLogin);
router.post('/signup', authExchangeLimiter, authController.signup);
router.post('/login', authExchangeLimiter, authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.get('/me', protect, authController.getMe);

module.exports = router;