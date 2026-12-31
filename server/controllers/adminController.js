const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const PromoCode = require('../models/PromoCode');
const StoreConfig = require('../models/StoreConfig');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getDashboard = asyncHandler(async (_req, res) => {
  const [totalCustomers, totalProducts, totalOrders, lowStockCount, revenueAgg, recentOrders, ordersByStatus] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Order.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.find().populate('userId', 'name email').sort({ createdAt: -1 }).limit(6),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

  // 6-month revenue & orders chart
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyAgg = await Order.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo }, orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
  ]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const salesSeries = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const hit = monthlyAgg.find((x) => x._id.year === y && x._id.month === m);
    salesSeries.push({
      month: `${months[m - 1]} ${String(y).slice(-2)}`,
      revenue: hit ? hit.revenue : 0,
      orders: hit ? hit.orders : 0,
    });
  }

  const categoryStock = await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 }, stock: { $sum: '$stock' } } },
    { $sort: { count: -1 } },
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        customers: totalCustomers,
        products: totalProducts,
        orders: totalOrders,
        revenue: totalRevenue,
        lowStockCount,
        categories: await Category.countDocuments(),
      },
      salesSeries,
      ordersByStatus: ordersByStatus.map((s) => ({ status: s._id, count: s.count })),
      categoryStock: categoryStock.map((c) => ({ category: c._id, count: c.count, stock: c.stock })),
      recentOrders,
    },
  });
});

const getOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') {
    filter.orderStatus = req.query.status;
  }
  const orders = await Order.find(filter)
    .populate('userId', 'name email phone')
    .populate('paymentId', 'transactionRef status method')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, note } = req.body;
  const valid = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!valid.includes(orderStatus)) {
    throw new ApiError(400, 'Invalid order status.');
  }

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');

  const prevStatus = order.orderStatus;
  order.orderStatus = orderStatus;
  if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'paid';
  }
  order.statusHistory.push({
    status: orderStatus,
    note: note || `Order status updated to ${orderStatus}.`,
  });
  await order.save();

  if (prevStatus !== 'Cancelled' && orderStatus === 'Cancelled') {
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
      )
    );
  }

  await Notification.create({
    userId: order.userId,
    title: `Order ${order.orderNumber} ${orderStatus}`,
    message: note || `Your order status is now ${orderStatus}.`,
    type: 'order',
  });

  res.json({ success: true, message: 'Order status updated.', data: order });
});

const getCustomers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const regex = { $regex: String(req.query.search).trim(), $options: 'i' };
    filter.$or = [{ name: regex }, { email: regex }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  const orderStats = await Order.aggregate([
    { $group: { _id: '$userId', orders: { $sum: 1 }, spent: { $sum: '$totalAmount' } } },
  ]);
  const statMap = new Map(orderStats.map((s) => [String(s._id), s]));

  const data = users.map((u) => {
    const st = statMap.get(String(u._id));
    return { ...u.toJSON(), orderCount: st?.orders || 0, totalSpent: st?.spent || 0 };
  });
  res.json({ success: true, data });
});

const getSalesReport = asyncHandler(async (_req, res) => {
  const topProducts = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.name',
        unitsSold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 10 },
  ]);

  res.json({ success: true, data: { topProducts } });
});

const getEnquiries = asyncHandler(async (_req, res) => {
  const enquiries = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ success: true, data: enquiries });
});

const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['new', 'resolved'].includes(status)) {
    throw new ApiError(400, 'Invalid enquiry status.');
  }
  const msg = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!msg) throw new ApiError(404, 'Enquiry not found.');
  res.json({ success: true, message: `Enquiry marked ${status}.`, data: msg });
});

const deleteEnquiry = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw new ApiError(404, 'Enquiry not found.');
  res.json({ success: true, message: 'Enquiry deleted.' });
});

const getCustomerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.params.id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

const updateReplacementStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'resolved'].includes(status)) {
    throw new ApiError(400, 'Invalid replacement status.');
  }
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');
  order.replacementRequest.status = status;
  order.statusHistory.push({
    status: `Replacement ${status}`,
    note: `Replacement request marked ${status} by admin.`,
  });
  await order.save();

  await Notification.create({
    userId: order.userId,
    title: `Replacement ${status} (${order.orderNumber})`,
    message: `Your plant replacement request for order ${order.orderNumber} is now ${status}.`,
    type: 'order',
  });
  res.json({ success: true, message: `Replacement marked ${status}.`, data: order });
});

const getPromos = asyncHandler(async (_req, res) => {
  const promos = await PromoCode.find().sort({ createdAt: -1 });
  res.json({ success: true, data: promos });
});

const createPromo = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  if (!code) throw new ApiError(400, 'Promo code is required.');
  const exists = await PromoCode.findOne({ code });
  if (exists) throw new ApiError(409, 'Promo code already exists.');
  const promo = await PromoCode.create({
    code,
    type: req.body.type === 'flat' ? 'flat' : 'percent',
    value: Number(req.body.value || 10),
    minSubtotal: Number(req.body.minSubtotal || 0),
    active: req.body.active !== false,
  });
  res.status(201).json({ success: true, message: 'Promo code created.', data: promo });
});

const togglePromo = asyncHandler(async (req, res) => {
  const promo = await PromoCode.findById(req.params.id);
  if (!promo) throw new ApiError(404, 'Promo code not found.');
  promo.active = !promo.active;
  await promo.save();
  res.json({ success: true, data: promo });
});

const deletePromo = asyncHandler(async (req, res) => {
  const promo = await PromoCode.findByIdAndDelete(req.params.id);
  if (!promo) throw new ApiError(404, 'Promo code not found.');
  res.json({ success: true, message: 'Promo deleted.' });
});

const updateStoreConfig = asyncHandler(async (req, res) => {
  const cfg = await StoreConfig.findOneAndUpdate(
    { key: 'global' },
    {
      announcementText: String(req.body.announcementText || '').trim().slice(0, 200),
      announcementActive: Boolean(req.body.announcementActive),
    },
    { upsert: true, new: true }
  );
  res.json({ success: true, message: 'Store announcement updated.', data: cfg });
});

module.exports = {
  getDashboard,
  getOrders,
  updateOrderStatus,
  getCustomers,
  getCustomerOrders,
  getSalesReport,
  getEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
  updateReplacementStatus,
  getPromos,
  createPromo,
  togglePromo,
  deletePromo,
  updateStoreConfig,
};
