const Product = require('../models/Product');
const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImageBuffer } = require('../services/uploadService');

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const getProducts = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category && req.query.category !== 'All') {
    filter.category = String(req.query.category).trim();
  }
  if (req.query.environment && ['indoor', 'outdoor', 'both'].includes(req.query.environment)) {
    filter.environment = req.query.environment === 'both'
      ? { $in: ['indoor', 'outdoor', 'both'] }
      : { $in: [req.query.environment, 'both'] };
  }
  if (req.query.featured === 'true') {
    filter.featured = true;
  }
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }
  if (req.query.search) {
    const regex = { $regex: String(req.query.search).trim(), $options: 'i' };
    filter.$or = [{ name: regex }, { category: regex }, { description: regex }];
  }

  let sortObj = { popularityScore: -1, createdAt: -1 };
  switch (req.query.sort) {
    case 'price_asc':
      sortObj = { price: 1 };
      break;
    case 'price_desc':
      sortObj = { price: -1 };
      break;
    case 'rating':
      sortObj = { rating: -1 };
      break;
    case 'newest':
      sortObj = { createdAt: -1 };
      break;
    default:
      sortObj = { popularityScore: -1, rating: -1 };
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Plant product not found.');

  const reviews = await Review.find({ productId: product._id })
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { product, reviews },
  });
});

const createProduct = asyncHandler(async (req, res) => {
  let images = [];
  if (Array.isArray(req.body.images)) {
    images = req.body.images.filter(Boolean);
  } else if (typeof req.body.images === 'string' && req.body.images.trim()) {
    images = req.body.images.split(',').map((u) => u.trim()).filter(Boolean);
  }
  if (req.file) {
    const uploaded = await uploadImageBuffer(req.file.buffer, 'greenbuddy-store/plants');
    images = [uploaded.url, ...images];
  }

  const price = Number(req.body.price);
  const originalPrice = Number(req.body.originalPrice || price);
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const baseSlug = toSlug(req.body.name);
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const product = await Product.create({
    name: req.body.name,
    slug,
    description: req.body.description,
    category: req.body.category,
    environment: req.body.environment || 'indoor',
    price,
    originalPrice,
    discountPercent,
    images,
    height: req.body.height || '30 - 45 cm',
    potSize: req.body.potSize || '6 inch Pot',
    sunlight: req.body.sunlight || 'Bright, indirect sunlight',
    wateringFrequency: req.body.wateringFrequency || 'Every 4-6 days',
    careInstructions: req.body.careInstructions || '',
    stock: Number(req.body.stock ?? 20),
    featured: req.body.featured === true || req.body.featured === 'true',
  });

  res.status(201).json({ success: true, message: 'Plant product added.', data: product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Plant product not found.');

  if (req.file) {
    const uploaded = await uploadImageBuffer(req.file.buffer, 'greenbuddy-store/plants');
    product.images = [uploaded.url, ...product.images];
  } else if (req.body.images !== undefined) {
    product.images = Array.isArray(req.body.images)
      ? req.body.images.filter(Boolean)
      : String(req.body.images).split(',').map((u) => u.trim()).filter(Boolean);
  }

  const fields = [
    'name',
    'description',
    'category',
    'environment',
    'height',
    'potSize',
    'sunlight',
    'wateringFrequency',
    'careInstructions',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) product[f] = req.body[f];
  });

  if (req.body.price !== undefined) product.price = Number(req.body.price);
  if (req.body.originalPrice !== undefined) product.originalPrice = Number(req.body.originalPrice);
  if (req.body.stock !== undefined) product.stock = Number(req.body.stock);
  if (req.body.featured !== undefined) {
    product.featured = req.body.featured === true || req.body.featured === 'true';
  }

  product.discountPercent =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  await product.save();
  res.json({ success: true, message: 'Product updated.', data: product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Plant product not found.');
  await Review.deleteMany({ productId: product._id });
  res.json({ success: true, message: 'Product deleted.' });
});

const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Plant product not found.');

  const review = await Review.findOneAndUpdate(
    { userId: req.user._id, productId: product._id },
    { rating: Number(req.body.rating), comment: String(req.body.comment).trim() },
    { upsert: true, new: true, runValidators: true }
  ).populate('userId', 'name avatar');

  const stats = await Review.aggregate([
    { $match: { productId: product._id } },
    { $group: { _id: '$productId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats[0]) {
    product.rating = Number(stats[0].avgRating.toFixed(1));
    product.reviewCount = stats[0].count;
    await product.save();
  }

  res.status(201).json({ success: true, message: 'Review saved.', data: review });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
};
