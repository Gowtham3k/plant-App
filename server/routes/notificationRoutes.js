const express = require('express');
const notif = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', notif.getNotifications);
router.put('/read-all', notif.markAllRead);
router.put('/:id/read', notif.markAsRead);

module.exports = router;
