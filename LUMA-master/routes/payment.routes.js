const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controllers');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/pay', authMiddleware, paymentController.initiatePayment);

router.get('/payment-callback', paymentController.paymentCallback);

// router.get('/events/:id', async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id)
//       .populate('organizer', 'firstName lastName fullName email')
//       .populate('tickets')
//       .populate('schedule');
      
//     if (!event) {
//       return res.status(404).json({ error: 'Event not found' });
//     }
    
//     res.json({ event });
//   } catch (error) {
//     console.error('Error fetching event:', error);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// // Make sure this endpoint also exists and returns the same structure
// router.get('/event-main/:id', async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id)
//       .populate('organizer', 'firstName lastName fullName email')
//       .populate('tickets')
//       .populate('schedule');
      
//     if (!event) {
//       return res.status(404).json({ error: 'Event not found' });
//     }
    
//     res.json({ event });
//   } catch (error) {
//     console.error('Error fetching event:', error);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

module.exports = router;