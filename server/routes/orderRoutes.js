const express = require('express');
const { body } = require('express-validator');
const ord = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();
router.use(protect);

router.post(
  '/',
  [
    body('paymentMethod').isIn(['COD', 'UPI', 'CARD']).withMessage('Invalid payment method.'),
    body('shippingAddress.fullName').trim().notEmpty().withMessage('Recipient name required.'),
    body('shippingAddress.phone').trim().notEmpty().withMessage('Phone number required.'),
    body('shippingAddress.street').trim().notEmpty().withMessage('Street address required.'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City required.'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State required.'),
    body('shippingAddress.postalCode').trim().notEmpty().withMessage('Postal code required.'),
    validateRequest,
  ],
  ord.createOrder
);
router.get('/my-orders', ord.getMyOrders);
router.get('/:id', ord.getOrderById);
router.put('/:id/cancel', ord.cancelOrder);
router.put('/:id/replacement', ord.requestReplacement);

module.exports = router;
