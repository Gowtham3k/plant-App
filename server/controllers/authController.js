const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Address = require('../models/Address');
const Notification = require('../models/Notification');
const Order = require('../models/Order');
const Review = require('../models/Review');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(user) {
  if (!env.jwtSecret) throw new ApiError(500, 'Server JWT secret is missing.');
  return jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const normalized = email.toLowerCase().trim();

  const exists = await User.findOne({ email: normalized });
  if (exists) throw new ApiError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalized,
    phone: (phone || '').trim(),
    passwordHash,
    role: 'customer',
  });

  await Notification.create({
    userId: user._id,
    title: 'Welcome to GreenBuddy!',
    message: 'Bring Nature Home. Explore 12 curated botanical categories and start your garden.',
    type: 'system',
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { token, user: user.toJSON() },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) throw new ApiError(401, 'Invalid email or password.');

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Invalid email or password.');

  const token = signToken(user);
  res.json({
    success: true,
    message: 'Login successful.',
    data: { token, user: user.toJSON() },
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toJSON() } });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
  if (req.body.phone !== undefined) updates.phone = String(req.body.phone).trim();
  if (req.body.avatar !== undefined) updates.avatar = String(req.body.avatar).trim();

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, message: 'Profile updated.', data: { user: updated.toJSON() } });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Current password is incorrect.');

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ success: true, message: 'Password updated successfully.' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });
  if (user) {
    const code = String(crypto.randomInt(100000, 999999));
    user.resetCodeHash = crypto.createHash('sha256').update(code).digest('hex');
    user.resetCodeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    if (env.nodeEnv !== 'production') {
      console.info(`[GreenBuddy Store Reset Code] ${email}: ${code}`);
    }
  }
  res.json({
    success: true,
    message: 'If that email exists, a 6-digit password reset code has been generated.',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, resetCode, newPassword } = req.body;
  const codeHash = crypto.createHash('sha256').update(String(resetCode || '').trim()).digest('hex');
  const user = await User.findOne({
    email: String(email || '').toLowerCase().trim(),
    resetCodeHash: codeHash,
    resetCodeExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +resetCodeHash +resetCodeExpiresAt');

  if (!user) throw new ApiError(400, 'Invalid or expired reset code.');

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.resetCodeHash = undefined;
  user.resetCodeExpiresAt = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset successful. Please log in.' });
});

const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  if (req.body?.password) {
    const userWithHash = await User.findById(userId).select('+passwordHash');
    const valid = await bcrypt.compare(req.body.password, userWithHash.passwordHash);
    if (!valid) throw new ApiError(401, 'Incorrect password.');
  }

  await Promise.all([
    Cart.deleteMany({ userId }),
    Wishlist.deleteMany({ userId }),
    Address.deleteMany({ userId }),
    Notification.deleteMany({ userId }),
    Review.deleteMany({ userId }),
    Order.updateMany({ userId }, { $set: { 'shippingAddress.fullName': 'Deleted Customer' } }),
    User.deleteOne({ _id: userId }),
  ]);

  res.json({ success: true, message: 'Your account has been permanently deleted.' });
});

module.exports = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  deleteAccount,
};
