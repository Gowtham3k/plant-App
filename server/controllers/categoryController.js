const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImageBuffer } = require('../services/uploadService');

function toSlug(str) {
  return String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  res.json({ success: true, data: categories });
});

const createCategory = asyncHandler(async (req, res) => {
  let image = req.body.image || '';
  if (req.file) {
    const uploaded = await uploadImageBuffer(req.file.buffer, 'greenbuddy-store/categories');
    image = uploaded.url;
  }

  const category = await Category.create({
    name: req.body.name,
    slug: toSlug(req.body.name),
    description: req.body.description,
    image,
    accentColor: req.body.accentColor || '#2E7D32',
    sortOrder: Number(req.body.sortOrder || 0),
  });

  res.status(201).json({ success: true, message: 'Category created.', data: category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found.');

  const oldName = cat.name;

  if (req.file) {
    const uploaded = await uploadImageBuffer(req.file.buffer, 'greenbuddy-store/categories');
    cat.image = uploaded.url;
  } else if (req.body.image !== undefined) {
    cat.image = req.body.image;
  }
  if (req.body.name !== undefined) {
    cat.name = req.body.name;
    cat.slug = toSlug(req.body.name);
  }
  if (req.body.description !== undefined) cat.description = req.body.description;
  if (req.body.accentColor !== undefined) cat.accentColor = req.body.accentColor;

  await cat.save();
  if (req.body.name && oldName !== cat.name) {
    await Product.updateMany({ category: oldName }, { category: cat.name });
  }
  res.json({ success: true, message: 'Category updated.', data: cat });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndDelete(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found.');
  res.json({ success: true, message: 'Category deleted.' });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
