const express = require('express');
const router = express.Router();
const { 
  searchEvents, 
  searchVendors, 
  searchAll 
} = require('../controllers/searchController');

// Search routes - all public
router.get('/search/events', searchEvents);
router.get('/search/vendors', searchVendors);
router.get('/search/all', searchAll);

module.exports = router;
