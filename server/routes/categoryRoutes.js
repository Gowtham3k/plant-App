const express = require('express');
const { body } = require('express-validator');
const cat = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', cat.getCategories);
router.post(
  '/',
  protect,
  adminOnly,
  upload.single('image'),
  [
    body('name').trim().notEmpty().withMessage('Category name is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
    validateRequest,
  ],
  cat.createCategory
);
router.put('/:id', protect, adminOnly, upload.single('image'), cat.updateCategory);
router.delete('/:id', protect, adminOnly, cat.deleteCategory);

module.exports = router;
