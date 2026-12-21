const express = require('express');
const admin = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, adminOnly);

router.get('/dashboard', admin.getDashboard);
router.get('/orders', admin.getOrders);
router.put('/orders/:id', admin.updateOrderStatus);
router.get('/customers', admin.getCustomers);
router.get('/reports', admin.getSalesReport);
router.get('/enquiries', admin.getEnquiries);
router.put('/enquiries/:id', admin.updateEnquiryStatus);
router.delete('/enquiries/:id', admin.deleteEnquiry);

module.exports = router;
