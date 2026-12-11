const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function computeCartPayload(cart) {
  const validItems = (cart?.items || []).filter((item) => item.productId);
  const subtotal = validItems.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );
  const deliveryCharge = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 79;
  const totalCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: validItems,
    totalCount,
    subtotal,
    deliveryCharge,
    totalPrice: subtotal + deliveryCharge,
  };
}

const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
  res.json({ success: true, data: computeCartPayload(cart) });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Plant product not found.');
  if (product.stock < qty) throw new ApiError(400, 'Insufficient plant stock available.');

  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const existing = cart.items.find((i) => String(i.productId) === String(productId));
  if (existing) {
    const nextQty = existing.quantity + qty;
    if (nextQty > product.stock) {
      throw new ApiError(400, `Only ${product.stock} in stock for ${product.name}.`);
    }
    existing.quantity = nextQty;
  } else {
    cart.items.push({ productId: product._id, quantity: qty });
  }

  await cart.save();
  await cart.populate('items.productId');

  res.status(201).json({
    success: true,
    message: 'Your plant has been added to the cart!',
    data: computeCartPayload(cart),
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const qty = parseInt(req.body.quantity, 10);
  if (Number.isNaN(qty) || qty < 1) {
    throw new ApiError(400, 'Quantity must be at least 1.');
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found.');

  const item = cart.items.id(req.params.id) || cart.items.find((i) => String(i.productId) === req.params.id);
  if (!item) throw new ApiError(404, 'Cart item not found.');

  const product = await Product.findById(item.productId);
  if (product && qty > product.stock) {
    throw new ApiError(400, `Only ${product.stock} available in stock.`);
  }

  item.quantity = qty;
  await cart.save();
  await cart.populate('items.productId');

  res.json({ success: true, data: computeCartPayload(cart) });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found.');

  cart.items = cart.items.filter(
    (i) => String(i._id) !== req.params.id && String(i.productId) !== req.params.id
  );
  await cart.save();
  await cart.populate('items.productId');

  res.json({ success: true, message: 'Removed from cart.', data: computeCartPayload(cart) });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, computeCartPayload };
