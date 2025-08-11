const Notification = require('../models/Notification');

// Send push notification (stub)
exports.sendPush = async (req, res) => {
  const userId = req.user._id;
  const { title, message } = req.body;
  const notification = await Notification.create({ userId, type: 'push', title, message });
  res.json({ success: true, notification });
};

// Send email notification (stub)
exports.sendEmail = async (req, res) => {
  const userId = req.user._id;
  const { title, message } = req.body;
  const notification = await Notification.create({ userId, type: 'email', title, message });
  res.json({ success: true, notification });
};

// Send email reminder (stub)
exports.sendReminder = async (req, res) => {
  const userId = req.user._id;
  const { title, message } = req.body;
  const notification = await Notification.create({ userId, type: 'email', title, message });
  res.json({ success: true, notification });
};

// Notify for new events
exports.notifyEvent = async (req, res) => {
  const userId = req.user._id;
  const { title, message } = req.body;
  const notification = await Notification.create({ userId, type: 'event', title, message });
  res.json({ success: true, notification });
};

// Notify for promotions
exports.notifyPromotion = async (req, res) => {
  const userId = req.user._id;
  const { title, message } = req.body;
  const notification = await Notification.create({ userId, type: 'promotion', title, message });
  res.json({ success: true, notification });
};

// Get all notifications for a user
exports.getNotifications = async (req, res) => {
  const userId = req.user._id;
  const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
  res.json(notifications);
};
