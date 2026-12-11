const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require('../controllers/notificationController');

// GET /api/notifications
router.get('/', protect, getNotifications);

// PUT /api/notifications/read-all  — must be before /:id routes
router.put('/read-all', protect, markAllAsRead);

// PUT /api/notifications/:id/read
router.put('/:id/read', protect, markAsRead);

// DELETE /api/notifications/:id
router.delete('/:id', protect, deleteNotification);

module.exports = router;
