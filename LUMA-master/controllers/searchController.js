const Event = require("../models/Event");
const User = require("../models/User"); // Assuming vendors are users with role 'vendor'

// @desc    Search events
// @route   GET /api/search/events
// @access  Public
const searchEvents = async (req, res) => {
  try {
    const {
      q,
      location,
      category,
      page = 1,
      limit = 12
    } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: "Search query is required" });
    }

    // Build search query
    const searchQuery = {
      status: "published",
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ]
    };

    // Add location filter if provided
    if (location && location.trim() !== '') {
      searchQuery.$and = [
        {
          $or: [
            { "location.city": { $regex: location, $options: 'i' } },
            { "location.country": { $regex: location, $options: 'i' } },
            { "location.venue": { $regex: location, $options: 'i' } },
            { "location.address": { $regex: location, $options: 'i' } }
          ]
        }
      ];
    }

    // Add category filter if provided
    if (category && category.trim() !== '') {
      if (searchQuery.$and) {
        searchQuery.$and.push({ category: { $regex: category, $options: 'i' } });
      } else {
        searchQuery.category = { $regex: category, $options: 'i' };
      }
    }

    // Execute search with pagination
    const events = await Event.find(searchQuery)
      .populate("organizer", "firstName lastName")
      .sort({ 
        "stats.interested": -1, 
        "schedule.startDate": 1 
      })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const count = await Event.countDocuments(searchQuery);

    // Transform events to match frontend expectations
    const transformedEvents = events.map(event => ({
      _id: event._id,
      title: event.title,
      description: event.description,
      banner: event.banner ? `/uploads/${event.banner}` : null,
      category: event.category,
      location: event.location,
      sessions: event.schedule?.sessions || [],
      date: event.schedule?.sessions?.[0]?.date || event.schedule?.startDate,
      ticketType: event.tickets?.[0]?.name || 'View Details',
      interested: event.stats?.interested || 0,
      organizer: event.organizer
    }));

    res.json({
      message: "Events search completed",
      events: transformedEvents,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalResults: count
    });

  } catch (error) {
    console.error("Search events error:", error);
    res.status(500).json({ 
      message: "Server error", 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Search vendors
// @route   GET /api/search/vendors
// @access  Public
const searchVendors = async (req, res) => {
  try {
    const {
      q,
      location,
      category,
      page = 1,
      limit = 12
    } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: "Search query is required" });
    }

    // Build search query for vendors
    // Assuming vendors are users with role 'vendor' or have a specific vendor field
    const searchQuery = {
      $and: [
        {
          $or: [
            { role: 'vendor' },
            { isVendor: true },
            { 'vendorProfile.isActive': true }
          ]
        },
        {
          $or: [
            { businessName: { $regex: q, $options: 'i' } },
            { firstName: { $regex: q, $options: 'i' } },
            { lastName: { $regex: q, $options: 'i' } },
            { 'vendorProfile.businessName': { $regex: q, $options: 'i' } },
            { 'vendorProfile.description': { $regex: q, $options: 'i' } },
            { 'vendorProfile.services': { $in: [new RegExp(q, 'i')] } },
            { 'vendorProfile.category': { $regex: q, $options: 'i' } }
          ]
        }
      ]
    };

    // Add location filter if provided
    if (location && location.trim() !== '') {
      searchQuery.$and.push({
        $or: [
          { city: { $regex: location, $options: 'i' } },
          { state: { $regex: location, $options: 'i' } },
          { country: { $regex: location, $options: 'i' } },
          { 'vendorProfile.location.city': { $regex: location, $options: 'i' } },
          { 'vendorProfile.location.state': { $regex: location, $options: 'i' } },
          { 'vendorProfile.location.country': { $regex: location, $options: 'i' } }
        ]
      });
    }

    // Add category filter if provided
    if (category && category.trim() !== '') {
      searchQuery.$and.push({
        $or: [
          { 'vendorProfile.category': { $regex: category, $options: 'i' } },
          { 'vendorProfile.services': { $in: [new RegExp(category, 'i')] } }
        ]
      });
    }

    // Execute search with pagination
    const vendors = await User.find(searchQuery)
      .select('firstName lastName email profileImage businessName city state country vendorProfile')
      .sort({ 
        'vendorProfile.rating': -1,
        createdAt: -1 
      })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const count = await User.countDocuments(searchQuery);

    // Transform vendors to match frontend expectations
    const transformedVendors = vendors.map(vendor => ({
      _id: vendor._id,
      name: `${vendor.firstName} ${vendor.lastName}`.trim(),
      businessName: vendor.businessName || vendor.vendorProfile?.businessName,
      description: vendor.vendorProfile?.description || 'Professional vendor',
      profileImage: vendor.profileImage ? `/uploads/${vendor.profileImage}` : null,
      category: vendor.vendorProfile?.category || 'General Services',
      location: {
        city: vendor.city || vendor.vendorProfile?.location?.city,
        state: vendor.state || vendor.vendorProfile?.location?.state,
        country: vendor.country || vendor.vendorProfile?.location?.country
      },
      rating: vendor.vendorProfile?.rating || null,
      services: vendor.vendorProfile?.services || []
    }));

    res.json({
      message: "Vendors search completed",
      vendors: transformedVendors,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalResults: count
    });

  } catch (error) {
    console.error("Search vendors error:", error);
    res.status(500).json({ 
      message: "Server error", 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Combined search (events and vendors)
// @route   GET /api/search/all
// @access  Public
const searchAll = async (req, res) => {
  try {
    const {
      q,
      location,
      page = 1,
      limit = 20
    } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: "Search query is required" });
    }

    // Split limit between events and vendors
    const halfLimit = Math.ceil(limit / 2);

    // Search both events and vendors simultaneously
    const [eventsResult, vendorsResult] = await Promise.all([
      searchEvents({ query: { q, location, page, limit: halfLimit } }, { json: () => {} }),
      searchVendors({ query: { q, location, page, limit: halfLimit } }, { json: () => {} })
    ]);

    // Combine results
    const results = {
      message: "Combined search completed",
      events: eventsResult.events || [],
      vendors: vendorsResult.vendors || [],
      totalResults: (eventsResult.totalResults || 0) + (vendorsResult.totalResults || 0),
      pagination: {
        events: {
          totalPages: eventsResult.totalPages || 1,
          currentPage: eventsResult.currentPage || 1,
          totalResults: eventsResult.totalResults || 0
        },
        vendors: {
          totalPages: vendorsResult.totalPages || 1,
          currentPage: vendorsResult.currentPage || 1,
          totalResults: vendorsResult.totalResults || 0
        }
      }
    };

    res.json(results);

  } catch (error) {
    console.error("Combined search error:", error);
    res.status(500).json({ 
      message: "Server error", 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  searchEvents,
  searchVendors,
  searchAll
};
