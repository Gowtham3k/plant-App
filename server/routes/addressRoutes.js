const express = require('express');
const { body } = require('express-validator');
const addr = require('../controllers/addressController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', addr.getAddresses);
router.post(
  '/',
  [
    body('fullName').trim().notEmpty().withMessage('Full name required.'),
    body('phone').trim().notEmpty().withMessage('Phone required.'),
    body('street').trim().notEmpty().withMessage('Street address required.'),
    body('city').trim().notEmpty().withMessage('City required.'),
    body('state').trim().notEmpty().withMessage('State required.'),
    body('postalCode').trim().notEmpty().withMessage('Postal code required.'),
    validateRequest,
  ],
  addr.createAddress
);
router.put('/:id', addr.updateAddress);
router.delete('/:id', addr.deleteAddress);

module.exports = router;
