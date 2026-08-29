const notificationService = require('../services/notificationService');

async function listNotifications(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await notificationService.listNotifications(userId);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const result = await notificationService.markAsRead(id, userId);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await notificationService.markAllAsRead(userId);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const result = await notificationService.deleteNotification(id, userId);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listNotifications,
  markRead,
  markAllRead,
  deleteNotification,
};
