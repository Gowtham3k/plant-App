const express = require('express');
const { body } = require('express-validator');
const cart = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', cart.getCart);
router.post(
  '/',
  [body('productId').isMongoId().withMessage('Valid productId required.'), validateRequest],
  cart.addToCart
);
router.put('/:id', cart.updateCartItem);
router.delete('/:id', cart.removeCartItem);

module.exports = router;
