const Notification = require('../models/Notification');

async function listNotifications(userId) {
  const items = await Notification.find({ owner: String(userId) }).sort({ createdAt: -1 }).limit(50);
  const unreadCount = await Notification.countDocuments({ owner: String(userId), isRead: false });

  return { items, unreadCount };
}

async function markAsRead(id, userId) {
  const notif = await Notification.findById(id);
  if (notif) {
    notif.isRead = true;
    await notif.save();
  }
  return { success: true, id };
}

async function markAllAsRead(userId) {
  const items = await Notification.find({ owner: String(userId), isRead: false });
  for (const item of items) {
    item.isRead = true;
    await item.save();
  }
  return { success: true, count: items.length };
}

async function deleteNotification(id, userId) {
  await Notification.findByIdAndDelete(id);
  return { success: true, id };
}

module.exports = {
  listNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
