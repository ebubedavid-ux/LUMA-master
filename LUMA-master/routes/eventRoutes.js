const express = require('express');
const router = express.Router();
const { 
  createEvent, 
  updateEvent, 
  deleteEvent, 
  getEvents, 
  getEvent,
  getMyEvents,
  getPopularEvents, 
  getTrendingEvents,
  getEventsByOrganizer,
  getRandomEvents,
  getTrendingByInterested,
  markInterested, 
  publishEvent, 
  filterEvents, 
  filterByCategory, 
  filterByPrice, 
  filterByDate, 
  partialUpdateEvent, 
  getEventBySlug,
  createEventLimiter,
  getEventsByCategories,
  getTrendingEventsByInterested,
  getEventsUpdated // Make sure to import this updated function
} = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// IMPORTANT: Order matters! Most specific routes first

// Authenticated routes that need to come BEFORE general routes
router.get('/events/me', authMiddleware, getMyEvents); // This MUST come before /events/:id
router.post('/events', authMiddleware, upload, createEventLimiter, createEvent);
router.put('/events/:id', authMiddleware, upload, updateEvent);
router.delete('/events/:id', authMiddleware, deleteEvent);
router.post('/events/:id/interested', authMiddleware, markInterested);
router.put('/events/:id/publish', authMiddleware, publishEvent);
router.patch('/events/:id/update', authMiddleware, upload, partialUpdateEvent);

// Public routes with specific patterns
router.get('/events/random', getRandomEvents);
router.get('/events/trending/interested', getTrendingEventsByInterested);
router.get('/events/trending', getTrendingEvents); // This will handle categories parameter
router.get('/events/popular/:city', getPopularEvents);
router.get('/events/organizer/:id', getEventsByOrganizer);
router.get('/events/filter', filterEvents);
router.get('/events/filter/category', filterByCategory);
router.get('/events/filter/price', filterByPrice);
router.get('/events/filter/date', filterByDate);
router.get('/events/slug/:slug', getEventBySlug);

// General routes (MUST come last)
router.get('/events/:id', getEvent);
router.get('/events', getEventsUpdated); // Use the updated function that handles categories

router.get('/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName fullName email')
      .populate('tickets')
      .populate('schedule');
      
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json({ event });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Make sure this endpoint also exists and returns the same structure
router.get('/event-main/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName fullName email')
      .populate('tickets')
      .populate('schedule');
      
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json({ event });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;




// const express = require('express');
// const router = express.Router();
// const { 
//   createEvent, 
//   updateEvent, 
//   deleteEvent, 
//   getEvents, 
//   getEvent,
//   getMyEvents,
//   getPopularEvents, 
//   getTrendingEvents, 
//   getEventsByOrganizer,
//   getRandomEvents,
//   getTrendingByInterested,
//   markInterested, 
//   publishEvent, 
//   filterEvents, 
//   filterByCategory, 
//   filterByPrice, 
//   filterByDate, 
//   partialUpdateEvent, 
//   getEventBySlug,
//   createEventLimiter,
//   getEventsByCategories,
//   getTrendingEventsByInterested
// } = require('../controllers/eventController');
// const authMiddleware = require('../middleware/authMiddleware');
// const upload = require('../middleware/uploadMiddleware');

// // IMPORTANT: Order matters! Most specific routes first

// // Authenticated routes that need to come BEFORE general routes
// router.get('/events/me', authMiddleware, getMyEvents); // This MUST come before /events/:id
// router.post('/events', authMiddleware, upload, createEventLimiter, createEvent);
// router.put('/events/:id', authMiddleware, upload, updateEvent);
// router.delete('/events/:id', authMiddleware, deleteEvent);
// router.post('/events/:id/interested', authMiddleware, markInterested);
// router.put('/events/:id/publish', authMiddleware, publishEvent);
// router.patch('/events/:id/update', authMiddleware, upload, partialUpdateEvent);

// // Public routes with specific patterns
// router.get('/events/random', getRandomEvents);
// router.get('/events/trending/interested', getTrendingEventsByInterested);
// router.get('/events/trending', getTrendingEvents);
// router.get('/events/popular/:city', getPopularEvents);
// router.get('/events/organizer/:id', getEventsByOrganizer);
// router.get('/events/filter', filterEvents);
// router.get('/events/filter/category', filterByCategory);
// router.get('/events/filter/price', filterByPrice);
// router.get('/events/filter/date', filterByDate);
// router.get('/events/slug/:slug', getEventBySlug);

// // General routes (MUST come last)
// router.get('/events/:id', getEvent);
// router.get('/events', getEvents);

// module.exports = router;