const express = require('express');
const { body } = require('express-validator');
const auth = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Full name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    validateRequest,
  ],
  auth.register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    validateRequest,
  ],
  auth.login
);

router.post('/logout', auth.logout);
router.post('/forgot-password', [body('email').isEmail().normalizeEmail(), validateRequest], auth.forgotPassword);
router.post(
  '/reset-password',
  [
    body('email').isEmail().normalizeEmail(),
    body('resetCode').trim().isLength({ min: 6, max: 6 }),
    body('newPassword').isLength({ min: 8 }),
    validateRequest,
  ],
  auth.resetPassword
);

router.get('/profile', protect, auth.getProfile);
router.put('/profile', protect, auth.updateProfile);
router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password required.'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'),
    validateRequest,
  ],
  auth.changePassword
);
router.delete('/account', protect, auth.deleteAccount);

module.exports = router;
