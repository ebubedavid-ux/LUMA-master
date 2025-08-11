// const express = require('express');
// const router = express.Router();
// const interestController = require('../controllers/interestController');
// const authMiddleware = require('../middleware/authMiddleware');

// // Toggle interest in an event
// router.post('/toggle/:eventId', authMiddleware, interestController.toggleInterest);

// // Get all events user is interested in
// router.get('/interested', authMiddleware, interestController.getInterestedEvents);

// // Check if user is interested in an event
// router.get('/check/:eventId', authMiddleware, interestController.checkInterest);

// module.exports = router;





const express = require('express');
const router = express.Router();
const interestController = require('../controllers/interestController');
const authMiddleware = require('../middleware/authMiddleware'); // Your auth middleware

// Interest routes
router.post('/toggle/:eventId', authMiddleware, interestController.toggleInterest);
router.get('/check/:eventId', authMiddleware, interestController.checkInterest);
router.get('/interested', authMiddleware, interestController.getUserInterestedEvents);

// Share tracking route
router.post("/share/:eventId", interestController.trackEventShare); // No auth required for sharing

module.exports = router;