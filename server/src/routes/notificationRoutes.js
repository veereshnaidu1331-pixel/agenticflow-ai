const express = require('express');
const notificationController = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/notifications
router.get('/', authMiddleware, notificationController.listNotifications);

// PUT /api/notifications/read-all
router.put('/read-all', authMiddleware, notificationController.markAllRead);

// PUT /api/notifications/:id/read
router.put('/:id/read', authMiddleware, notificationController.markRead);

// DELETE /api/notifications/:id
router.delete('/:id', authMiddleware, notificationController.deleteNotification);

module.exports = router;
