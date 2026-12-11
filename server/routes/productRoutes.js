const express = require('express');
const { body } = require('express-validator');
const prod = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', prod.getProducts);
router.get('/:id', prod.getProductById);

router.post(
  '/',
  protect,
  adminOnly,
  upload.single('image'),
  [
    body('name').trim().notEmpty().withMessage('Plant name is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
    body('category').trim().notEmpty().withMessage('Category is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required.'),
    validateRequest,
  ],
  prod.createProduct
);

router.put('/:id', protect, adminOnly, upload.single('image'), prod.updateProduct);
router.delete('/:id', protect, adminOnly, prod.deleteProduct);

router.post(
  '/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5.'),
    body('comment').trim().isLength({ min: 2, max: 800 }).withMessage('Review comment required.'),
    validateRequest,
  ],
  prod.addReview
);

module.exports = router;
