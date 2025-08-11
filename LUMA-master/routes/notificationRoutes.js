const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/push', authMiddleware, notificationController.sendPush);
router.post('/email', authMiddleware, notificationController.sendEmail);
router.post('/reminder', authMiddleware, notificationController.sendReminder);
router.post('/event', authMiddleware, notificationController.notifyEvent);
router.post('/promotion', authMiddleware, notificationController.notifyPromotion);
router.get('/', authMiddleware, notificationController.getNotifications);

module.exports = router;
