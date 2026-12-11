const express = require('express');
const { body } = require('express-validator');
const wl = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', wl.getWishlist);
router.post(
  '/',
  [body('productId').isMongoId().withMessage('Valid productId required.'), validateRequest],
  wl.addToWishlist
);
router.delete('/:id', wl.removeFromWishlist);

module.exports = router;
