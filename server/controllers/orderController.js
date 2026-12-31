const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { resolvePromoDiscount } = require('./promoController');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

async function computeOrderTotals(subtotal, promoCodeRaw) {
  const { promoCode, discountAmount } = await resolvePromoDiscount(subtotal, promoCodeRaw);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryCharge = discountedSubtotal >= 999 ? 0 : 79;
  const totalAmount = discountedSubtotal + deliveryCharge;
  return {
    promoCode,
    discountAmount,
    deliveryCharge,
    totalAmount,
  };
}

const createPaymentSession = asyncHandler(async (req, res) => {
  const { method, amount, promoCode } = req.body;
  if (!['UPI', 'CARD'].includes(method)) {
    throw new ApiError(400, 'Gateway session is only required for UPI or CARD payments.');
  }

  const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
  const validItems = (cart?.items || []).filter((i) => i.productId);
  if (validItems.length === 0) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  const subtotal = validItems.reduce((s, i) => s + i.productId.price * i.quantity, 0);
  const { totalAmount: computedTotal } = await computeOrderTotals(subtotal, promoCode);

  if (amount !== undefined && Number(amount) !== computedTotal) {
    throw new ApiError(400, 'Payment amount mismatch with cart total.');
  }

  const gatewaySessionId = `gb_pay_${crypto.randomBytes(8).toString('hex')}`;
  const payment = await Payment.create({
    userId: req.user._id,
    amount: computedTotal,
    method,
    gateway: 'GreenBuddyTestGateway',
    gatewaySessionId,
    status: 'created',
  });

  res.status(201).json({
    success: true,
    data: {
      paymentId: payment._id,
      gatewaySessionId,
      amount: computedTotal,
      currency: payment.currency,
      mode: 'test',
    },
  });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { paymentId, simulateOutcome = 'success', upiId, cardLast4 } = req.body;
  const payment = await Payment.findOne({ _id: paymentId, userId: req.user._id });
  if (!payment) throw new ApiError(404, 'Payment session not found.');

  if (simulateOutcome === 'fail') {
    payment.status = 'failed';
    await payment.save();
    throw new ApiError(402, 'Payment declined by test gateway. Order was not placed.');
  }

  if (payment.method === 'UPI' && (!upiId || !String(upiId).includes('@'))) {
    throw new ApiError(400, 'Please enter a valid UPI ID (e.g. name@upi).');
  }
  if (payment.method === 'CARD' && (!cardLast4 || String(cardLast4).length !== 4)) {
    throw new ApiError(400, 'Please provide valid test card details.');
  }

  payment.status = 'confirmed';
  payment.transactionRef = `TXN-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  payment.confirmedAt = new Date();
  await payment.save();

  res.json({
    success: true,
    message: 'Payment confirmed by gateway.',
    data: {
      paymentId: payment._id,
      status: payment.status,
      transactionRef: payment.transactionRef,
      confirmedAt: payment.confirmedAt,
    },
  });
});

const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, paymentId, promoCode, giftMessage } = req.body;

  if (!['COD', 'UPI', 'CARD'].includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method.');
  }

  const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
  const validItems = (cart?.items || []).filter((i) => i.productId);
  if (validItems.length === 0) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  for (const item of validItems) {
    if (item.productId.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for ${item.productId.name}.`);
    }
  }

  const subtotal = validItems.reduce((s, i) => s + i.productId.price * i.quantity, 0);
  const {
    promoCode: appliedPromo,
    discountAmount,
    deliveryCharge,
    totalAmount,
  } = await computeOrderTotals(subtotal, promoCode);

  let paymentStatus = 'pending';
  let linkedPaymentId = null;

  if (paymentMethod === 'UPI' || paymentMethod === 'CARD') {
    if (!paymentId) {
      throw new ApiError(402, 'Payment confirmation is required before creating order.');
    }
    const payment = await Payment.findOne({ _id: paymentId, userId: req.user._id });
    if (!payment || payment.status !== 'confirmed') {
      throw new ApiError(402, 'Payment has not been confirmed by the gateway.');
    }
    if (payment.amount !== totalAmount) {
      throw new ApiError(400, 'Confirmed payment amount does not match order total.');
    }
    paymentStatus = 'paid';
    linkedPaymentId = payment._id;
  } else {
    const codPayment = await Payment.create({
      userId: req.user._id,
      amount: totalAmount,
      method: 'COD',
      gateway: 'CashOnDelivery',
      gatewaySessionId: `cod_${crypto.randomBytes(6).toString('hex')}`,
      status: 'created',
    });
    linkedPaymentId = codPayment._id;
  }

  const orderNumber = `GB-${Date.now().toString().slice(-6)}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;

  const orderItems = validItems.map((i) => ({
    productId: i.productId._id,
    name: i.productId.name,
    image: i.productId.images?.[0] || '',
    price: i.productId.price,
    quantity: i.quantity,
  }));

  const order = await Order.create({
    orderNumber,
    userId: req.user._id,
    items: orderItems,
    shippingAddress,
    subtotal,
    deliveryCharge,
    promoCode: appliedPromo,
    discountAmount,
    giftMessage: String(giftMessage || '').trim().slice(0, 250),
    totalAmount,
    paymentMethod,
    paymentStatus,
    paymentId: linkedPaymentId,
    orderStatus: paymentStatus === 'paid' ? 'Confirmed' : 'Placed',
    statusHistory: [
      {
        status: paymentStatus === 'paid' ? 'Confirmed' : 'Placed',
        note:
          paymentStatus === 'paid'
            ? 'Payment verified and order confirmed.'
            : 'Cash on Delivery order placed.',
      },
    ],
  });

  // Decrement inventory and boost popularity score
  await Promise.all(
    validItems.map((i) =>
      Product.findByIdAndUpdate(i.productId._id, {
        $inc: { stock: -i.quantity, popularityScore: i.quantity * 5 },
      })
    )
  );

  // Clear user cart
  cart.items = [];
  await cart.save();

  await Notification.create({
    userId: req.user._id,
    title: `Order ${orderNumber} Placed`,
    message: 'Your Green Journey Begins! Our nursery team is preparing your plants.',
    type: 'order',
  });

  res.status(201).json({
    success: true,
    message: 'Your Green Journey Begins!',
    data: order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id })
    .populate('paymentId', 'transactionRef status method confirmedAt')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id }).populate(
    'paymentId',
    'transactionRef status method confirmedAt'
  );
  if (!order) throw new ApiError(404, 'Order not found.');
  res.json({ success: true, data: order });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found.');

  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    throw new ApiError(400, `Cannot cancel order once it is ${order.orderStatus}.`);
  }

  order.orderStatus = 'Cancelled';
  order.statusHistory.push({
    status: 'Cancelled',
    note: 'Order cancelled by customer.',
  });
  await order.save();

  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
    )
  );

  await Notification.create({
    userId: req.user._id,
    title: `Order ${order.orderNumber} Cancelled`,
    message: 'Your order has been cancelled and stock has been released.',
    type: 'order',
  });

  res.json({ success: true, message: 'Order cancelled.', data: order });
});

const requestReplacement = asyncHandler(async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 5) {
    throw new ApiError(400, 'Please describe the issue (at least 5 characters).');
  }
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found.');
  if (order.orderStatus !== 'Delivered') {
    throw new ApiError(400, 'Replacement can only be requested for delivered orders.');
  }

  order.replacementRequest = {
    requested: true,
    reason: reason.slice(0, 400),
    status: 'requested',
    requestedAt: new Date(),
  };
  order.statusHistory.push({
    status: 'Replacement Requested',
    note: reason.slice(0, 200),
  });
  await order.save();

  await Notification.create({
    userId: req.user._id,
    title: `Replacement Requested (${order.orderNumber})`,
    message: 'Our nursery team has received your replacement request and will review it soon.',
    type: 'order',
  });

  res.json({ success: true, message: 'Replacement request submitted.', data: order });
});

module.exports = {
  createPaymentSession,
  verifyPayment,
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestReplacement,
};
