const express = require('express');
const { body } = require('express-validator');
const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('subject').trim().isLength({ min: 2, max: 150 }).withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Message must be at least 5 characters.'),
    validateRequest,
  ],
  asyncHandler(async (req, res) => {
    const saved = await ContactMessage.create({
      name: req.body.name,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message,
    });

    res.status(201).json({
      success: true,
      message: 'Your botanical inquiry has been received! Our horticulturists will reply soon.',
      data: saved,
    });
  })
);

module.exports = router;
