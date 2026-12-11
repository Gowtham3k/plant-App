const express = require('express');
const { body } = require('express-validator');
const ord = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();
router.use(protect);

router.post(
  '/create-session',
  [body('method').isIn(['UPI', 'CARD']).withMessage('Method must be UPI or CARD.'), validateRequest],
  ord.createPaymentSession
);
router.post(
  '/verify',
  [body('paymentId').isMongoId().withMessage('Valid paymentId required.'), validateRequest],
  ord.verifyPayment
);

module.exports = router;
