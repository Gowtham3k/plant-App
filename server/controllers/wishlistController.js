const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getWishlist = asyncHandler(async (req, res) => {
  const wl = await Wishlist.findOne({ userId: req.user._id }).populate('products');
  res.json({ success: true, data: wl ? wl.products : [] });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found.');

  const wl = await Wishlist.findOneAndUpdate(
    { userId: req.user._id },
    { $addToSet: { products: product._id } },
    { upsert: true, new: true }
  ).populate('products');

  res.status(201).json({ success: true, message: 'Added to wishlist.', data: wl.products });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wl = await Wishlist.findOneAndUpdate(
    { userId: req.user._id },
    { $pull: { products: req.params.id } },
    { new: true }
  ).populate('products');

  res.json({ success: true, message: 'Removed from wishlist.', data: wl ? wl.products : [] });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
