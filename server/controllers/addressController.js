const Address = require('../models/Address');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getAddresses = asyncHandler(async (req, res) => {
  const list = await Address.find({ userId: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, data: list });
});

const createAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }
  const address = await Address.create({
    userId: req.user._id,
    label: req.body.label || 'Home',
    fullName: req.body.fullName,
    phone: req.body.phone,
    street: req.body.street,
    city: req.body.city,
    state: req.body.state,
    postalCode: req.body.postalCode,
    country: req.body.country || 'India',
    isDefault: Boolean(req.body.isDefault),
  });
  res.status(201).json({ success: true, message: 'Address saved.', data: address });
});

const updateAddress = asyncHandler(async (req, res) => {
  const addr = await Address.findOne({ _id: req.params.id, userId: req.user._id });
  if (!addr) throw new ApiError(404, 'Address not found.');

  if (req.body.isDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }

  ['label', 'fullName', 'phone', 'street', 'city', 'state', 'postalCode', 'country', 'isDefault'].forEach(
    (f) => {
      if (req.body[f] !== undefined) addr[f] = req.body[f];
    }
  );
  await addr.save();
  res.json({ success: true, message: 'Address updated.', data: addr });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const addr = await Address.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!addr) throw new ApiError(404, 'Address not found.');
  res.json({ success: true, message: 'Address deleted.' });
});

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress };
