const Event = require("../models/Event");
const rateLimit = require("express-rate-limit");
const slugify = require("slugify");

// Helper to generate a unique slug
async function generateUniqueSlug(title) {
  let baseSlug = slugify(title, { lower: true, strict: true });
  let slug = baseSlug;
  let count = 1;
  while (await Event.findOne({ slug })) {
    slug = `${baseSlug}-${count++}`;
  }
  return slug;
}

const createEventLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Max 5 requests per window
  message: "Too many events created. Try again later.",
});

// const createEvent = async (req, res) => {
//   try {
//     // 1) Ensure multer ran
//     if (!req.files || !req.files.banner || !req.files.banner2) {
//       return res
//         .status(400)
//         .json({ message: "Both banner and banner2 files are required" });
//     }

//     const bannerFile = req.files.banner[0];
//     const banner2File = req.files.banner2[0];

//     // 2) Pull all the flat fields
//     const {
//       title,
//       description,
//       category,
//       status = "draft",
//       mode,
//       ticketType,
//       price,
//       quantity,
//       organizer, // used as venue name if in-person
//       contact, // phone number
//       address,
//       city,
//       country,
//       onlineLink,
//     } = req.body;

//     // 3) Basic validation
//     if (!title) return res.status(400).json({ message: "Title is required" });
//     if (!description)
//       return res.status(400).json({ message: "Description is required" });
//     if (!category)
//       return res.status(400).json({ message: "Category is required" });
//     if (!mode)
//       return res.status(400).json({ message: "Event mode is required" });

//     // 4) Sessions → schedule.sessions
//     let sessions = [];
//     try {
//       sessions =
//         typeof req.body.sessions === "string"
//           ? JSON.parse(req.body.sessions)
//           : req.body.sessions;
//     } catch {
//       return res.status(400).json({ message: "Invalid sessions format" });
//     }
//     if (!Array.isArray(sessions) || sessions.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "At least one session is required" });
//     }
//     for (const s of sessions) {
//       if (!s.date || !s.startTime || !s.endTime) {
//         return res
//           .status(400)
//           .json({ message: "Each session needs date, startTime and endTime" });
//       }
//     }
//     const schedule = { sessions, isRecurring: false, recurrencePattern: null };

//     // 5) Online vs In-person
//     let isOnline = false,
//       location,
//       onlineDetails;
//     if (mode === "Online") {
//       isOnline = true;
//       if (!onlineLink)
//         return res
//           .status(400)
//           .json({ message: "onlineLink is required for online events" });
//       onlineDetails = { platform: "Custom", link: onlineLink };
//     } else {
//       if (!address || !city || !country) {
//         return res.status(400).json({
//           message:
//             "address, city and country are required for in-person events",
//         });
//       }
//       location = { venue: organizer || "", address, city, country };
//     }

//     // 6) Build tickets array
//     const tickets = [];
//     const qty = parseInt(quantity, 10) || 1;
//     if (ticketType === "Free") {
//       tickets.push({ name: "Free", price: 0, quantity: qty });
//     } else {
//       tickets.push({
//         name: ticketType,
//         price: parseFloat(price) || 0,
//         quantity: qty,
//       });
//     }

//     // 7) Slug
//     const slug = await generateUniqueSlug(title);

//     // 8) Assemble final event
//     const event = new Event({
//       title,
//       slug,
//       description,
//       category,
//       status,
//       organizer: req.user.id,
//       banner: bannerFile.filename,
//       banner2: banner2File.filename,
//       schedule,
//       isOnline,
//       ...(location && { location }),
//       ...(onlineDetails && { onlineDetails }),
//       tickets,
//       contact: { phone: contact },
//     });

//     await event.save();
//     res.status(201).json({ message: "Event created successfully", event });
//   } catch (err) {
//     console.error("Create Event Error:", err);
//     if (err.name === "ValidationError") {
//       return res
//         .status(400)
//         .json({ message: "Validation error", error: err.message });
//     }
//     if (err.code === 11000) {
//       return res.status(400).json({
//         message: "Duplicate slug error",
//         error: "An event with that title already exists",
//       });
//     }
//     res.status(500).json({
//       message: "Server error",
//       error:
//         process.env.NODE_ENV === "development"
//           ? err.message
//           : "Internal server error",
//     });
//   }
// };


const createEvent = async (req, res) => {
  try {
    // 1) Verify token first
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // 2) Ensure multer ran
    if (!req.files || !req.files.banner || !req.files.banner2) {
      return res
        .status(400)
        .json({ message: "Both banner and banner2 files are required" });
    }

    const bannerFile = req.files.banner[0];
    const banner2File = req.files.banner2[0];

    // 3) Pull all the flat fields
    const {
      title,
      description,
      category,
      status = "draft",
      mode,
      ticketType,
      price,
      quantity,
      organizer, // used as venue name if in-person
      contact, // phone number
      address,
      city,
      country,
      onlineLink,
    } = req.body;

    // 4) Basic validation
    if (!title) return res.status(400).json({ message: "Title is required" });
    if (!description)
      return res.status(400).json({ message: "Description is required" });
    if (!category)
      return res.status(400).json({ message: "Category is required" });
    if (!mode)
      return res.status(400).json({ message: "Event mode is required" });

    // 5) Sessions → schedule.sessions
    let sessions = [];
    try {
      sessions =
        typeof req.body.sessions === "string"
          ? JSON.parse(req.body.sessions)
          : req.body.sessions;
    } catch {
      return res.status(400).json({ message: "Invalid sessions format" });
    }
    if (!Array.isArray(sessions) || sessions.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one session is required" });
    }
    for (const s of sessions) {
      if (!s.date || !s.startTime || !s.endTime) {
        return res
          .status(400)
          .json({ message: "Each session needs date, startTime and endTime" });
      }
    }
    const schedule = { sessions, isRecurring: false, recurrencePattern: null };

    // 6) Online vs In-person
    let isOnline = false,
      location,
      onlineDetails;
    if (mode === "Online") {
      isOnline = true;
      if (!onlineLink)
        return res
          .status(400)
          .json({ message: "onlineLink is required for online events" });
      onlineDetails = { platform: "Custom", link: onlineLink };
    } else {
      if (!address || !city || !country) {
        return res.status(400).json({
          message:
            "address, city and country are required for in-person events",
        });
      }
      location = { venue: organizer || "", address, city, country };
    }

    // 7) Build tickets array
    const tickets = [];
    const qty = parseInt(quantity, 10) || 1;
    if (ticketType === "Free") {
      tickets.push({ name: "Free", price: 0, quantity: qty });
    } else {
      tickets.push({
        name: ticketType,
        price: parseFloat(price) || 0,
        quantity: qty,
      });
    }

    // 8) Slug
    const slug = await generateUniqueSlug(title);

    // 9) Assemble final event
    const event = new Event({
      title,
      slug,
      description,
      category,
      status,
      organizer: req.user.id, // Use the authenticated user's ID
      banner: bannerFile.filename,
      banner2: banner2File.filename,
      schedule,
      isOnline,
      ...(location && { location }),
      ...(onlineDetails && { onlineDetails }),
      tickets,
      contact: { phone: contact },
    });

    await event.save();
    res.status(201).json({ message: "Event created successfully", event });
  } catch (err) {
    console.error("Create Event Error:", err);
    if (err.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Validation error", error: err.message });
    }
    if (err.code === 11000) {
      return res.status(400).json({
        message: "Duplicate slug error",
        error: "An event with that title already exists",
      });
    }
    res.status(500).json({
      message: "Server error",
      error:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Internal server error",
    });
  }
};

// Edit Event
const editEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event updated", event });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update Banner
const updateBanner = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { bannerUrl: req.body.bannerUrl },
      { new: true }
    );
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json({ message: "Banner updated", event });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Add Ticket Type
const addTicket = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    event.tickets.push(req.body);
    await event.save();
    res.json({ message: "Ticket added", event });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Add Review
const addReview = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    event.reviews.push({ ...req.body, user: req.user.id });
    await event.save();
    res.json({ message: "Review added", event });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Edit Ticket
const editTicket = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const ticket = event.tickets.id(req.params.ticketId);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    Object.assign(ticket, req.body);
    await event.save();
    res.json({ message: "Ticket updated", ticket });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete Ticket
const deleteTicket = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const ticket = event.tickets.id(req.params.ticketId);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    ticket.remove();
    await event.save();
    res.json({ message: "Ticket deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Add Session
const addSession = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    event.sessions.push(req.body);
    await event.save();
    res.json({ message: "Session added", sessions: event.sessions });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Edit Session
const editSession = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const session = event.sessions.id(req.params.sessionId);
    if (!session) return res.status(404).json({ message: "Session not found" });
    Object.assign(session, req.body);
    await event.save();
    res.json({ message: "Session updated", session });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete Session
const deleteSession = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const session = event.sessions.id(req.params.sessionId);
    if (!session) return res.status(404).json({ message: "Session not found" });
    session.remove();
    await event.save();
    res.json({ message: "Session deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all reviews for an event
const getReviews = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "reviews.user",
      "fullName"
    );
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ reviews: event.reviews });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Get all events (with filtering)
// @route   GET /api/events
// @access  Public
// const getEvents = async (req, res) => {
//   try {
//     const {
//       search,
//       location,
//       category,
//       price,
//       date,
//       format,
//       page = 1,
//       limit = 10,
//     } = req.query;

//     // Build query object
//     const query = { status: "published" };

//     // Flexible search by title, category, and location (city, venue, country)
//     if (search) {
//       const searchRegex = new RegExp(search, "i");
//       query.$or = [
//         { title: searchRegex },
//         { category: searchRegex },
//         { "location.city": searchRegex },
//         { "location.venue": searchRegex },
//         { "location.country": searchRegex },
//       ];
//     }

//     // Category filter (exact match)
//     if (category) {
//       query.category = category;
//     }

//     // Location filter (exact match on city)
//     if (location) {
//       query["location.city"] = new RegExp(location, "i");
//     }

//     // Price filter
//     if (price === "free") {
//       query["ticketInfo.isFree"] = true;
//     } else if (price === "paid") {
//       query["ticketInfo.isFree"] = false;
//     }

//     // Date filter
//     if (date) {
//       const now = new Date();
//       let startDate, endDate;

//       switch (date) {
//         case "today":
//           startDate = new Date(now.setHours(0, 0, 0, 0));
//           endDate = new Date(now.setHours(23, 59, 59, 999));
//           break;
//         case "tomorrow":
//           startDate = new Date(now.setDate(now.getDate() + 1));
//           startDate.setHours(0, 0, 0, 0);
//           endDate = new Date(startDate);
//           endDate.setHours(23, 59, 59, 999);
//           break;
//         case "thisWeekend":
//           // Saturday
//           startDate = new Date(now);
//           startDate.setDate(now.getDate() + (6 - now.getDay()));
//           startDate.setHours(0, 0, 0, 0);
//           // Sunday
//           endDate = new Date(startDate);
//           endDate.setDate(startDate.getDate() + 1);
//           endDate.setHours(23, 59, 59, 999);
//           break;
//         case "thisWeek":
//           startDate = new Date(now);
//           startDate.setHours(0, 0, 0, 0);
//           endDate = new Date(now);
//           endDate.setDate(now.getDate() + (7 - now.getDay()));
//           endDate.setHours(23, 59, 59, 999);
//           break;
//         default:
//           // Handle custom date range if needed
//           break;
//       }

//       if (startDate && endDate) {
//         query["schedule.startDate"] = { $gte: startDate, $lte: endDate };
//       }
//     }

//     // Format filter (online/in-person)
//     if (format === "online") {
//       query.isOnline = true;
//     } else if (format === "inPerson") {
//       query.isOnline = false;
//     }

//     // Execute query with pagination
//     const events = await Event.find(query)
//       .populate("category", "name")
//       .populate("organizer", "firstName lastName")
//       .sort({ "schedule.startDate": 1 })
//       .limit(limit * 1)
//       .skip((page - 1) * limit)
//       .exec();

//     // Get total count for pagination
//     const count = await Event.countDocuments(query);

//     res.json({
//       message: "Events fetched successfully",
//       events,
//       totalPages: Math.ceil(count / limit),
//       currentPage: page,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("category", "name")
      .populate("organizer", "firstName lastName email phone");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Increment view count if stats exists
    if (event.stats && event.stats.views !== undefined) {
      event.stats.views += 1;
      await event.save();
    }

    res.json({
      message: "Event fetched successfully",
      event,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Get popular events in a city
// @route   GET /api/events/popular/:city
// @access  Public
const getPopularEvents = async (req, res) => {
  try {
    const events = await Event.find({
      "location.city": new RegExp(req.params.city, "i"),
      status: "published",
    })
      .sort({ "stats.interested": -1, "stats.views": -1 })
      .limit(6)
      .populate("category", "name");

    res.json({ message: "Popular events fetched successfully", events });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Get trending events globally
// @route   GET /api/events/trending
// @access  Public
// const getTrendingEvents = async (req, res) => {
//   try {
//     // Get events from last 30 days, ordered by engagement
//     const thirtyDaysAgo = new Date();
//     thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

//     const events = await Event.aggregate([
//       {
//         $match: {
//           status: "published",
//           "schedule.startDate": { $gte: thirtyDaysAgo },
//         },
//       },
//       {
//         $addFields: {
//           engagementScore: {
//             $add: [
//               { $multiply: ["$stats.interested", 3] },
//               { $multiply: ["$stats.views", 1] },
//               { $multiply: ["$stats.shares", 2] },
//             ],
//           },
//         },
//       },
//       { $sort: { engagementScore: -1 } },
//       { $limit: 6 },
//       {
//         $lookup: {
//           from: "categories",
//           localField: "category",
//           foreignField: "_id",
//           as: "category",
//         },
//       },
//       { $unwind: "$category" },
//       {
//         $project: {
//           title: 1,
//           description: 1,
//           featuredImage: 1,
//           "location.city": 1,
//           "location.venue": 1,
//           "schedule.startDate": 1,
//           "schedule.startTime": 1,
//           "ticketInfo.isFree": 1,
//           "ticketInfo.tickets.price": 1,
//           "stats.interested": 1,
//           "category.name": 1,
//         },
//       },
//     ]);

//     res.json({ message: "Trending events fetched successfully", events });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };


const getTrendingEvents = async (req, res) => {
  try {
    const { categories, limit = 12 } = req.query;
    
    // Get events from last 30 days, ordered by engagement
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Build match criteria
    const matchCriteria = {
      status: "published",
      createdAt: { $gte: thirtyDaysAgo }
    };

    // Add category filter if provided
    if (categories) {
      const categoryArray = categories.split(',').map(cat => cat.trim());
      matchCriteria.category = { $in: categoryArray };
    }

    const events = await Event.aggregate([
      {
        $match: matchCriteria
      },
      {
        $addFields: {
          engagementScore: {
            $add: [
              { $multiply: [{ $ifNull: ["$stats.interested", 0] }, 3] },
              { $multiply: [{ $ifNull: ["$stats.views", 0] }, 1] },
              { $multiply: [{ $ifNull: ["$stats.shares", 0] }, 2] }
            ]
          }
        }
      },
      { $sort: { engagementScore: -1, "stats.interested": -1, createdAt: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: "users",
          localField: "organizer",
          foreignField: "_id",
          as: "organizer"
        }
      },
      {
        $unwind: {
          path: "$organizer",
          preserveNullAndEmptyArrays: true
        }
      }
    ]);

    res.json({ 
      message: "Trending events fetched successfully", 
      events 
    });
  } catch (err) {
    console.error("Get trending events error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Organizer/Admin)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is organizer or admin
    if (
      (!event.organizer || event.organizer.toString() !== req.user.id) &&
      !req.user.isAdmin
    ) {
      return res
        .status(401)
        .json({ message: "Not authorized to update this event" });
    }

    const {
      title,
      description,
      category,
      subCategory,
      featuredImage,
      tags,
      isOnline,
      location,
      onlineDetails,
      schedule,
      ticketInfo,
      status,
    } = req.body;

    // Basic manual validation
    if (!title || !description) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    event.title = title || event.title;
    event.description = description || event.description;
    event.category = category || event.category;
    event.subCategory = subCategory || event.subCategory;
    event.featuredImage = featuredImage || event.featuredImage;
    event.tags = tags || event.tags;
    event.isOnline = isOnline !== undefined ? isOnline : event.isOnline;
    event.location = location || event.location;
    event.onlineDetails = onlineDetails || event.onlineDetails;
    event.schedule = schedule || event.schedule;
    event.ticketInfo = ticketInfo || event.ticketInfo;
    // Only allow status change if admin or organizer
    if (
      status &&
      (req.user.isAdmin ||
        (event.organizer && event.organizer.toString() === req.user.id))
    ) {
      event.status = status;
    }
    const updatedEvent = await event.save();
    res.json({ message: "Event updated successfully", event: updatedEvent });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Organizer/Admin)
// const deleteEvent = async (req, res) => {
//   try {
//     // Use findOneAndDelete to ensure only the organizer can delete their event
//     const deletedEvent = await Event.findOneAndDelete({
//       _id: req.params.id,
//       organizer: req.user.id,
//     });

//     if (!deletedEvent) {
//       return res
//         .status(401)
//         .json({ message: "Not authorized to delete this event" });
//     }

//     res.json({ message: "Event deleted successfully" });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// @desc    Get events by organizer
// @route   GET /api/events/organizer/:id
// @access  Public
const getEventsByOrganizer = async (req, res) => {
  try {
    const events = await Event.find({
      organizer: req.params.id,
      status: "published",
    })
      .sort({ "schedule.startDate": 1 })
      .populate("category", "name");

    res.json({ message: "Events by organizer fetched successfully", events });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Mark event as interested
// @route   POST /api/events/:id/interested
// @access  Private
const markInterested = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user already marked interest
    // (You'd need a UserEventInteraction model for this in a real app)

    // Increment interested count
    event.stats.interested += 1;
    await event.save();

    res.json({ message: "Event marked as interested successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Publish an event
// @route   PUT /api/events/:id/publish
// @access  Private (Organizer only)
const publishEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Only the organizer can publish their event
    if (!event.organizer || event.organizer.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ message: "Not authorized to publish this event" });
    }

    event.status = "published";
    await event.save();

    res.json({ message: "Event published successfully", event });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Filter events by category, date, price, location, and format
// @route   GET /api/events/filter
// @access  Public
const filterEvents = async (req, res) => {
  try {
    const {
      category,
      date,
      price,
      location,
      format,
      page = 1,
      limit = 10,
    } = req.query;
    const query = { status: "published" };

    // Category filter
    if (category) query.category = category;

    // Location filter (city, case-insensitive)
    if (location) query["location.city"] = new RegExp(location, "i");

    // Price filter
    if (price === "free") query["ticketInfo.isFree"] = true;
    else if (price === "paid") query["ticketInfo.isFree"] = false;

    // Date filter
    if (date) {
      const now = new Date();
      let startDate, endDate;
      switch (date) {
        case "today":
          startDate = new Date(now.setHours(0, 0, 0, 0));
          endDate = new Date(now.setHours(23, 59, 59, 999));
          break;
        case "tomorrow":
          startDate = new Date(now.setDate(now.getDate() + 1));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setHours(23, 59, 59, 999);
          break;
        case "thisWeekend":
          startDate = new Date(now);
          startDate.setDate(now.getDate() + (6 - now.getDay()));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 1);
          endDate.setHours(23, 59, 59, 999);
          break;
        case "thisWeek":
          startDate = new Date(now);
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(now);
          endDate.setDate(now.getDate() + (7 - now.getDay()));
          endDate.setHours(23, 59, 59, 999);
          break;
      }
      if (startDate && endDate) {
        query["schedule.startDate"] = { $gte: startDate, $lte: endDate };
      }
    }

    // Format filter
    if (format === "online") query.isOnline = true;
    else if (format === "inPerson" || format === "offline")
      query.isOnline = false;

    // Pagination and fetch
    const events = await Event.find(query)
      .sort({ "schedule.startDate": 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Event.countDocuments(query);

    res.json({
      message: "Filtered events fetched successfully",
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Filter events by category
// @route   GET /api/events/filter/category
// @access  Public
const filterByCategory = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    if (!category)
      return res.status(400).json({ message: "Category is required." });
    const query = { status: "published", category };
    const events = await Event.find(query)
      .sort({ "schedule.startDate": 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const count = await Event.countDocuments(query);
    res.json({
      message: "Events filtered by category fetched successfully",
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Filter events by price
// @route   GET /api/events/filter/price
// @access  Public
const filterByPrice = async (req, res) => {
  try {
    const { price, page = 1, limit = 10 } = req.query;
    if (!price || (price !== "free" && price !== "paid")) {
      return res
        .status(400)
        .json({ message: 'Price must be "free" or "paid".' });
    }
    const query = { status: "published" };
    query["ticketInfo.isFree"] = price === "free";
    const events = await Event.find(query)
      .sort({ "schedule.startDate": 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const count = await Event.countDocuments(query);
    res.json({
      message: "Events filtered by price fetched successfully",
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Filter events by date
// @route   GET /api/events/filter/date
// @access  Public
const filterByDate = async (req, res) => {
  try {
    const { date, page = 1, limit = 10 } = req.query;
    if (!date) return res.status(400).json({ message: "Date is required." });
    const query = { status: "published" };
    const now = new Date();
    let startDate, endDate;
    switch (date) {
      case "today":
        startDate = new Date(now.setHours(0, 0, 0, 0));
        endDate = new Date(now.setHours(23, 59, 59, 999));
        break;
      case "tomorrow":
        startDate = new Date(now.setDate(now.getDate() + 1));
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "thisWeekend":
        startDate = new Date(now);
        startDate.setDate(now.getDate() + (6 - now.getDay()));
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 1);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "thisWeek":
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(now);
        endDate.setDate(now.getDate() + (7 - now.getDay()));
        endDate.setHours(23, 59, 59, 999);
        break;
      case "nextMonth":
        startDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        endDate = new Date(
          now.getFullYear(),
          now.getMonth() + 2,
          0,
          23,
          59,
          59,
          999
        );
        break;
      default:
        return res.status(400).json({ message: "Invalid date filter." });
    }
    if (startDate && endDate) {
      query["schedule.startDate"] = { $gte: startDate, $lte: endDate };
    }
    const events = await Event.find(query)
      .sort({ "schedule.startDate": 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const count = await Event.countDocuments(query);
    res.json({
      message: "Events filtered by date fetched successfully",
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


const deepMerge = (target, source) => {
  for (const key in source) {
    if (
      source[key] &&
      typeof source[key] === "object" &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === "object"
    ) {
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
};

// @desc    Partially update event (all fields except title, supports deep merge)
// @route   PATCH /api/events/:id/update
// @access  Private (Organizer/Admin)
const partialUpdateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    // Check if user is organizer or admin
    if (
      (!event.organizer || event.organizer.toString() !== req.user.id) &&
      !req.user.isAdmin
    ) {
      return res
        .status(401)
        .json({ message: "Not authorized to update this event" });
    }
    // Prevent title change
    if (req.body.title && req.body.title !== event.title) {
      return res.status(400).json({
        message:
          "Event title cannot be changed. Please create a new event if you want a different title.",
      });
    }
    // Fields that can be updated (including nested)
    const updatableFields = [
      "description",
      "category",
      "subCategory",
      "featuredImage",
      "tags",
      "isOnline",
      "location",
      "onlineDetails",
      "schedule",
      "ticketInfo",
      "status",
    ];
    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (
          ["location", "onlineDetails", "schedule"].includes(field) &&
          typeof req.body[field] === "object" &&
          req.body[field] !== null
        ) {
          // Deep merge for nested objects
          deepMerge(event[field], req.body[field]);
        } else {
          event[field] = req.body[field];
        }
      }
    });
    const updatedEvent = await event.save();
    res.json({
      message: "Event updated successfully (title unchanged)",
      event: updatedEvent,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Get event by slug
// @route   GET /api/events/slug/:slug
// @access  Public
const getEventBySlug = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      status: "published",
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event fetched successfully", event });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getEventsByCategories = async (req, res) => {
  try {
    const {
      categories,
      country,
      mode,
      page = 1,
      limit = 10,
    } = req.query;

    // Build query object
    const query = { status: "published" };

    // Add category filter if provided
    if (categories) {
      const categoryArray = categories.split(',').map(cat => cat.trim());
      query.category = { $in: categoryArray };
    }

    // Add country filter
    if (country) {
      query["location.country"] = new RegExp(country, "i");
    }

    // Add mode filter (Online/Offline)
    if (mode === "Online") {
      query.isOnline = true;
    } else if (mode === "In-person") {
      query.isOnline = false;
    }

    // Execute query with pagination
    const events = await Event.find(query)
      .populate("organizer", "fullname")
      .sort({ "schedule.startDate": 1, "stats.interested": -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Transform events to match frontend expectations
    const transformedEvents = events.map(event => ({
      _id: event._id,
      title: event.title,
      description: event.description,
      banner: event.banner ? `/uploads/${event.banner}` : '/images/default-event.jpg',
      category: event.category,
      location: event.location,
      sessions: event.schedule?.sessions || [],
      date: event.schedule?.sessions?.[0]?.date || event.schedule?.startDate,
      ticketType: event.tickets?.[0]?.name || 'View Details',
      interested: event.stats?.interested || 0,
      organizer: event.organizer
    }));

    // Get total count for pagination
    const count = await Event.countDocuments(query);

    res.json({
      message: "Events fetched successfully",
      events: transformedEvents,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("Get events by categories error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

  const getTrendingByInterested = async (req, res) => {
    try {
      const { categories, limit = 12 } = req.query;
      
      const query = { status: "published" };
      
      if (categories) {
        const categoryArray = categories.split(',');
        query.category = { $in: categoryArray };
      }

      const events = await Event.find(query)
        .sort({ "stats.interested": -1, "stats.views": -1 })
        .limit(parseInt(limit))
        .populate("organizer", "firstName lastName");

      res.json({ 
        message: "Trending events fetched successfully",
        events 
      });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

const getMyEvents = async (req, res) => {
  try {
    // Detailed logging for debugging
    console.log('getMyEvents called');
    console.log('req.user:', req.user);
    console.log('req.query:', req.query);

    // Verify authentication
    if (!req.user || !req.user.id) {
      console.log('Authentication failed - no user or user ID');
      return res.status(401).json({ 
        success: false,
        message: "Authentication required" 
      });
    }

    const { status } = req.query;
    const query = { organizer: req.user.id };

    console.log('Base query:', query);

    // Handle status filters
    if (status) {
      const today = new Date();
      
      switch(status.toLowerCase()) {
        case 'published':
        case 'draft':
        case 'cancelled':
          query.status = status.toLowerCase();
          break;
        case 'upcoming':
          query.status = 'published';
          query['schedule.sessions.date'] = { $gte: today };
          break;
        case 'past':
          query.status = 'published';
          query['schedule.sessions.date'] = { $lt: today };
          break;
      }
    }

    console.log('Final query:', query);

    const events = await Event.find(query)
      .sort({ createdAt: -1 })
      .populate("organizer", "firstName lastName fullName");

    console.log('Events found:', events.length);

    return res.status(200).json({
      success: true,
      count: events.length,
      data: events,
      message: "Events fetched successfully"
    });

  } catch (err) {
    console.error("Get my events error:", err);
    return res.status(500).json({ 
      success: false,
      message: "Failed to fetch events",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Update your existing getEvents function to handle the organizer=me case
// const getEventsUpdated = async (req, res) => {
//   try {
//     const {
//       search,
//       location,
//       category,
//       categories,
//       country,
//       mode,
//       price,
//       date,
//       format,
//       organizer,
//       page = 1,
//       limit = 10,
//     } = req.query;

//     // Handle user's own events
//     if (organizer === 'me') {
//       if (!req.user) {
//         return res.status(401).json({ message: "Authentication required" });
//       }

//       const events = await Event.find({ organizer: req.user.id })
//         .sort({ createdAt: -1 })
//         .populate("organizer", "firstName lastName fullName");

//       return res.json({
//         message: "Your events fetched successfully",
//         events,
//       });
//     }

//     // Build query object for public events
//     const query = { status: "published" };

//     // Flexible search by title, category, and location
//     if (search) {
//       const searchRegex = new RegExp(search, "i");
//       query.$or = [
//         { title: searchRegex },
//         { category: searchRegex },
//         { "location.city": searchRegex },
//         { "location.venue": searchRegex },
//         { "location.country": searchRegex },
//       ];
//     }

//     // Category filter
//     if (category) {
//       query.category = category;
//     }

//     // Categories filter (multiple categories)
//     if (categories) {
//       const categoryArray = categories.split(',').map(cat => cat.trim());
//       query.category = { $in: categoryArray };
//     }

//     // Country filter
//     if (country) {
//       query["location.country"] = new RegExp(country, "i");
//     }

//     // Mode filter
//     if (mode === "Online") {
//       query.isOnline = true;
//     } else if (mode === "Offline" || mode === "In-person") {
//       query.isOnline = false;
//     }

//     // Location filter
//     if (location) {
//       query["location.city"] = new RegExp(location, "i");
//     }

//     // Price filter
//     if (price === "free") {
//       query["tickets.price"] = { $lte: 0 };
//     } else if (price === "paid") {
//       query["tickets.price"] = { $gt: 0 };
//     }

//     // Date filter
//     if (date) {
//       const now = new Date();
//       let startDate, endDate;

//       switch (date) {
//         case "today":
//           startDate = new Date(now.setHours(0, 0, 0, 0));
//           endDate = new Date(now.setHours(23, 59, 59, 999));
//           break;
//         case "tomorrow":
//           startDate = new Date(now.setDate(now.getDate() + 1));
//           startDate.setHours(0, 0, 0, 0);
//           endDate = new Date(startDate);
//           endDate.setHours(23, 59, 59, 999);
//           break;
//         case "thisWeekend":
//           startDate = new Date(now);
//           startDate.setDate(now.getDate() + (6 - now.getDay()));
//           startDate.setHours(0, 0, 0, 0);
//           endDate = new Date(startDate);
//           endDate.setDate(startDate.getDate() + 1);
//           endDate.setHours(23, 59, 59, 999);
//           break;
//         case "thisWeek":
//           startDate = new Date(now);
//           startDate.setHours(0, 0, 0, 0);
//           endDate = new Date(now);
//           endDate.setDate(now.getDate() + (7 - now.getDay()));
//           endDate.setHours(23, 59, 59, 999);
//           break;
//       }

//       if (startDate && endDate) {
//         query["schedule.sessions.date"] = { $gte: startDate, $lte: endDate };
//       }
//     }

//     // Format filter
//     if (format === "online") {
//       query.isOnline = true;
//     } else if (format === "inPerson") {
//       query.isOnline = false;
//     }

//     // Execute query with pagination
//     const events = await Event.find(query)
//       .populate("organizer", "firstName lastName fullName")
//       .sort({ "schedule.sessions.date": 1, createdAt: -1 })
//       .limit(limit * 1)
//       .skip((page - 1) * limit)
//       .exec();

//     // Get total count for pagination
//     const count = await Event.countDocuments(query);

//     res.json({
//       message: "Events fetched successfully",
//       events,
//       totalPages: Math.ceil(count / limit),
//       currentPage: page,
//     });
//   } catch (err) {
//     console.error("Get events error:", err);
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };


const getEventsUpdated = async (req, res) => {
  try {
    const {
      search,
      location,
      category,
      categories,
      country,
      mode,
      price,
      date,
      format,
      organizer,
      page = 1,
      limit = 10,
    } = req.query;

    // Handle user's own events
    if (organizer === 'me') {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const events = await Event.find({ organizer: req.user.id })
        .sort({ createdAt: -1 })
        .populate("organizer", "firstName lastName fullName");

      return res.json({
        message: "Your events fetched successfully",
        events,
      });
    }

    // Build query object for public events
    const query = { status: "published" };

    // Flexible search by title, category, and location
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { title: searchRegex },
        { category: searchRegex },
        { "location.city": searchRegex },
        { "location.venue": searchRegex },
        { "location.country": searchRegex },
      ];
    }

    // Category filter (single category)
    if (category) {
      query.category = category;
    }

    // Categories filter (multiple categories) - This is what we need for interests
    if (categories) {
      const categoryArray = categories.split(',').map(cat => cat.trim());
      query.category = { $in: categoryArray };
    }

    // Country filter
    if (country) {
      query["location.country"] = new RegExp(country, "i");
    }

    // Mode filter
    if (mode === "Online") {
      query.isOnline = true;
    } else if (mode === "Offline" || mode === "In-person") {
      query.isOnline = false;
    }

    // Location filter
    if (location) {
      query["location.city"] = new RegExp(location, "i");
    }

    // Price filter
    if (price === "free") {
      query["tickets.price"] = { $lte: 0 };
    } else if (price === "paid") {
      query["tickets.price"] = { $gt: 0 };
    }

    // Date filter
    if (date) {
      const now = new Date();
      let startDate, endDate;

      switch (date) {
        case "today":
          startDate = new Date(now.setHours(0, 0, 0, 0));
          endDate = new Date(now.setHours(23, 59, 59, 999));
          break;
        case "tomorrow":
          startDate = new Date(now.setDate(now.getDate() + 1));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setHours(23, 59, 59, 999);
          break;
        case "thisWeekend":
          startDate = new Date(now);
          startDate.setDate(now.getDate() + (6 - now.getDay()));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 1);
          endDate.setHours(23, 59, 59, 999);
          break;
        case "thisWeek":
          startDate = new Date(now);
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(now);
          endDate.setDate(now.getDate() + (7 - now.getDay()));
          endDate.setHours(23, 59, 59, 999);
          break;
      }

      if (startDate && endDate) {
        query["schedule.sessions.date"] = { $gte: startDate, $lte: endDate };
      }
    }

    // Format filter
    if (format === "online") {
      query.isOnline = true;
    } else if (format === "inPerson") {
      query.isOnline = false;
    }

    console.log("Final query:", JSON.stringify(query, null, 2)); // Debug log

    // Execute query with pagination
    const events = await Event.find(query)
      .populate("organizer", "firstName lastName fullName")
      .sort({ "schedule.sessions.date": 1, "stats.interested": -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const count = await Event.countDocuments(query);

    res.json({
      message: "Events fetched successfully",
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("Get events error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// @desc    Get all events (with filtering and user's own events)
// @route   GET /api/events
// @access  Public/Private
const getEvents = async (req, res) => {
  try {
    const {
      search,
      location,
      category,
      categories,
      country,
      mode,
      price,
      date,
      format,
      organizer,
      page = 1,
      limit = 10,
    } = req.query;

    // Handle user's own events
    if (organizer === 'me') {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const events = await Event.find({ organizer: req.user.id })
        .sort({ createdAt: -1 })
        .populate("organizer", "firstName lastName fullName");

      return res.json({
        message: "Your events fetched successfully",
        events,
      });
    }

    // Build query object for public events
    const query = { status: "published" };

    // Flexible search by title, category, and location
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { title: searchRegex },
        { category: searchRegex },
        { "location.city": searchRegex },
        { "location.venue": searchRegex },
        { "location.country": searchRegex },
      ];
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Categories filter (multiple categories)
    if (categories) {
      const categoryArray = categories.split(',').map(cat => cat.trim());
      query.category = { $in: categoryArray };
    }

    // Country filter
    if (country) {
      query["location.country"] = new RegExp(country, "i");
    }

    // Mode filter
    if (mode === "Online") {
      query.isOnline = true;
    } else if (mode === "Offline" || mode === "In-person") {
      query.isOnline = false;
    }

    // Location filter
    if (location) {
      query["location.city"] = new RegExp(location, "i");
    }

    // Price filter
    if (price === "free") {
      query["tickets.price"] = { $lte: 0 };
    } else if (price === "paid") {
      query["tickets.price"] = { $gt: 0 };
    }

    // Date filter
    if (date) {
      const now = new Date();
      let startDate, endDate;

      switch (date) {
        case "today":
          startDate = new Date(now.setHours(0, 0, 0, 0));
          endDate = new Date(now.setHours(23, 59, 59, 999));
          break;
        case "tomorrow":
          startDate = new Date(now.setDate(now.getDate() + 1));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setHours(23, 59, 59, 999);
          break;
        case "thisWeekend":
          startDate = new Date(now);
          startDate.setDate(now.getDate() + (6 - now.getDay()));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 1);
          endDate.setHours(23, 59, 59, 999);
          break;
        case "thisWeek":
          startDate = new Date(now);
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(now);
          endDate.setDate(now.getDate() + (7 - now.getDay()));
          endDate.setHours(23, 59, 59, 999);
          break;
      }

      if (startDate && endDate) {
        query["schedule.sessions.date"] = { $gte: startDate, $lte: endDate };
      }
    }

    // Format filter
    if (format === "online") {
      query.isOnline = true;
    } else if (format === "inPerson") {
      query.isOnline = false;
    }

    // Execute query with pagination
    const events = await Event.find(query)
      .populate("organizer", "firstName lastName fullName")
      .sort({ "schedule.sessions.date": 1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const count = await Event.countDocuments(query);

    res.json({
      message: "Events fetched successfully",
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("Get events error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Delete event (only by organizer)
// @route   DELETE /api/events/:id
// @access  Private (Organizer only)
const deleteEvent = async (req, res) => {
  try {
    // Find the event first to check ownership
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is the organizer
    if (!event.organizer || event.organizer.toString() !== req.user.id) {
      return res.status(401).json({ 
        message: "Not authorized to delete this event. You can only delete events you created." 
      });
    }

    // Delete the event
    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Delete event error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Get random events with filters
// @route   GET /api/events/random
// @access  Public
const getRandomEvents = async (req, res) => {
  try {
    const { country, mode, categories, limit = 12 } = req.query;
    
    const query = { status: "published" };
    
    if (country) query["location.country"] = new RegExp(country, "i");
    if (mode === "Online") query.isOnline = true;
    if (categories) {
      const categoryArray = categories.split(',').map(cat => cat.trim());
      query.category = { $in: categoryArray };
    }

    const events = await Event.aggregate([
      { $match: query },
      { $sample: { size: parseInt(limit) } },
      {
        $lookup: {
          from: "users",
          localField: "organizer",
          foreignField: "_id",
          as: "organizer"
        }
      },
      { $unwind: { path: "$organizer", preserveNullAndEmptyArrays: true } }
    ]);

    res.json({ 
      message: "Random events fetched successfully",
      events 
    });
  } catch (err) {
    console.error("Get random events error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Get trending events by interest count
// @route   GET /api/events/trending/interested
// @access  Public
const getTrendingEventsByInterested = async (req, res) => {
  try {
    const { categories, limit = 12 } = req.query;
    
    const query = { status: "published" };
    
    if (categories) {
      const categoryArray = categories.split(',').map(cat => cat.trim());
      query.category = { $in: categoryArray };
    }

    const events = await Event.find(query)
      .sort({ "stats.interested": -1, "stats.views": -1, createdAt: -1 })
      .limit(parseInt(limit))
      .populate("organizer", "firstName lastName fullName");

    res.json({ 
      message: "Trending events by interest fetched successfully",
      events 
    });
  } catch (err) {
    console.error("Get trending events by interested error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


module.exports = {
  createEventLimiter,
  createEvent,
  editEvent,
  updateBanner,
  addTicket,
  addReview,
  editTicket,
  deleteTicket,
  addSession,
  editSession,
  deleteSession,
  getReviews,
  getEvents,
  getEvent,
  getPopularEvents,
  getTrendingEvents,
  updateEvent,
  deleteEvent,
  getEventsByOrganizer,
  markInterested,
  publishEvent,
  filterEvents,
  filterByCategory,
  filterByPrice,
  filterByDate,
  partialUpdateEvent,
  getEventBySlug,
  getEventsByCategories,
  getTrendingEventsByInterested,
  // getEventsUpdated,
  getRandomEvents,
  getTrendingByInterested,
  getMyEvents,
  getEventsUpdated,
};
