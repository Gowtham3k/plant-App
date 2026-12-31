const express = require('express');
const admin = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, adminOnly);

router.get('/dashboard', admin.getDashboard);
router.get('/orders', admin.getOrders);
router.put('/orders/:id', admin.updateOrderStatus);
router.put('/orders/:id/replacement', admin.updateReplacementStatus);
router.get('/customers', admin.getCustomers);
router.get('/customers/:id/orders', admin.getCustomerOrders);
router.get('/reports', admin.getSalesReport);
router.get('/enquiries', admin.getEnquiries);
router.put('/enquiries/:id', admin.updateEnquiryStatus);
router.delete('/enquiries/:id', admin.deleteEnquiry);
router.get('/promos', admin.getPromos);
router.post('/promos', admin.createPromo);
router.put('/promos/:id/toggle', admin.togglePromo);
router.delete('/promos/:id', admin.deletePromo);
router.put('/store-config', admin.updateStoreConfig);

module.exports = router;
