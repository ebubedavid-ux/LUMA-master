const UserEventInterest = require("../models/UserEventInterest");
const Event = require("../models/Event");
const User = require("../models/User");

// Toggle interest in an event
// const toggleInterest = async (req, res) => {
//   console.log("🚀 toggleInterest hit!", {
//     user: req.user && req.user.id,
//     eventId: req.params.eventId,
//   });
//   try {
//     const userId = req.user.id;
//     const eventId = req.params.eventId;

//     // 1) Verify user exists
//     const user = await User.findById(userId);
//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     // 2) Verify event exists & is published
//     const event = await Event.findById(eventId);
//     if (!event) {
//       return res.status(404).json({ error: "Event not found" });
//     }
//     if (event.status !== "published") {
//       return res.status(400).json({
//         error: "Can only mark interest on published events",
//       });
//     }

//     // 3) Check existing interest using findOneAndDelete
//     const existing = await UserEventInterest.findOneAndDelete({
//       user: userId,
//       event: eventId,
//     });

//     if (existing) {
//       // Interest exists - we're removing it
//       // Decrement interested count in Event
//       const updatedEvent = await Event.findByIdAndUpdate(
//         eventId,
//         { $inc: { "stats.interested": -1 } },
//         { new: true }
//       );

//       return res.json({
//         success: true,
//         message: "Interest removed",
//         isInterested: false,
//         eventId,
//         interestedCount: updatedEvent.stats.interested,
//       });
//     } else {
//       // No existing interest - we're adding it
//       // Create new interest record
//       const newInterest = await UserEventInterest.create({
//         user: userId,
//         event: eventId,
//       });

//       // Increment interested count in Event
//       const updatedEvent = await Event.findByIdAndUpdate(
//         eventId,
//         { $inc: { "stats.interested": 1 } },
//         { new: true }
//       );

//       return res.json({
//         success: true,
//         message: "Interest added",
//         isInterested: true,
//         eventId,
//         interestedCount: updatedEvent.stats.interested,
//         interestRecord: newInterest,
//       });
//     }
//   } catch (err) {
//     console.error("Toggle interest error:", err);
//     res.status(500).json({
//       success: false,
//       error: "Server error",
//       details: err.message,
//     });
//   }
// };

// // Get all events the current user is interested in
// const getInterestedEvents = async (req, res) => {
//   console.log("🚀 getInterestedEvents hit!", {
//     user: req.user && req.user.id,
//   });
//   try {
//     const userId = req.user.id;

//     // 1) Verify user exists
//     const user = await User.findById(userId);
//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     // 2) Get all interest records with populated event data
//     const records = await UserEventInterest.find({ user: userId })
//       .populate({
//         path: "event",
//         match: { status: "published" }, // Only populate published events
//         select:
//           "title description category banner tickets stats schedule location isOnline",
//       })
//       .sort({ createdAt: -1 });

//     // Filter out any records where the event was null (due to not being published)
//     const validRecords = records.filter((record) => record.event !== null);

//     // 3) Transform data for frontend
//     const events = validRecords.map((r) => ({
//       interestId: r._id,
//       interestedAt: r.createdAt,
//       event: r.event,
//     }));

//     res.json({
//       success: true,
//       message: "Interested events fetched successfully",
//       count: events.length,
//       events,
//     });
//   } catch (err) {
//     console.error("Get interested events error:", err);
//     res.status(500).json({
//       success: false,
//       error: "Server error",
//       details: err.message,
//     });
//   }
// };

// // Check if user is interested in an event
// const checkInterest = async (req, res) => {
//   try {
//     const interest = await UserEventInterest.findOne({
//       user: req.user.id,
//       event: req.params.eventId,
//     });
//     res.json({
//       success: true,
//       isInterested: !!interest,
//     });
//   } catch (err) {
//     res.status(500).json({
//       success: false,
//       error: "Server error",
//     });
//   }
// };

// module.exports = {
//   toggleInterest,
//   getInterestedEvents,
//   checkInterest,
// };




/// ============= INTEREST CONTROLLER =============

const toggleInterest = async (req, res) => {
  console.log("🚀 toggleInterest hit!", {
    user: req.user && req.user.id,
    eventId: req.params.eventId,
  });
  
  try {
    const userId = req.user.id;
    const eventId = req.params.eventId;

    // 1) Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // 2) Verify event exists & is published
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    if (event.status !== "published") {
      return res.status(400).json({
        error: "Can only mark interest on published events",
      });
    }

    // 3) Check if interest already exists
    const existingInterest = await UserEventInterest.findOne({
      user: userId,
      event: eventId,
    });

    if (existingInterest) {
      // Interest exists - REMOVE it
      await UserEventInterest.findByIdAndDelete(existingInterest._id);
      
      // Decrement interested count in Event (ensure it doesn't go below 0)
      const updatedEvent = await Event.findByIdAndUpdate(
        eventId,
        { 
          $inc: { "stats.interested": -1 },
          $max: { "stats.interested": 0 } // Ensure it doesn't go negative
        },
        { new: true }
      );

      console.log("✅ Interest removed successfully", {
        userId,
        eventId,
        newCount: updatedEvent.stats.interested
      });

      return res.json({
        success: true,
        message: "Interest removed",
        isInterested: false,
        eventId,
        interestedCount: updatedEvent.stats.interested,
      });
    } else {
      // No existing interest - ADD it
      const newInterest = await UserEventInterest.create({
        user: userId,
        event: eventId,
      });

      // Increment interested count in Event
      const updatedEvent = await Event.findByIdAndUpdate(
        eventId,
        { $inc: { "stats.interested": 1 } },
        { new: true }
      );

      console.log("✅ Interest added successfully", {
        userId,
        eventId,
        newCount: updatedEvent.stats.interested
      });

      return res.json({
        success: true,
        message: "Interest added",
        isInterested: true,
        eventId,
        interestedCount: updatedEvent.stats.interested,
        interestRecord: newInterest,
      });
    }
    
  } catch (err) {
    console.error("❌ Toggle interest error:", err);
    res.status(500).json({
      success: false,
      error: "Server error",
      details: err.message,
    });
  }
};

// Check if user is interested in an event
const checkInterest = async (req, res) => {
  try {
    const userId = req.user.id;
    const eventId = req.params.eventId;

    const interest = await UserEventInterest.findOne({
      user: userId,
      event: eventId,
    });

    res.json({
      success: true,
      isInterested: !!interest,
      eventId,
    });
  } catch (err) {
    console.error("❌ Check interest error:", err);
    res.status(500).json({
      success: false,
      error: "Server error",
      details: err.message,
    });
  }
};

// Get user's interested events
const getUserInterestedEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const interests = await UserEventInterest.find({ user: userId })
      .populate({
        path: 'event',
        match: { status: 'published' }, // Only get published events
        select: 'title description banner category schedule location isOnline tickets stats createdAt'
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Filter out null events (unpublished events)
    const validInterests = interests.filter(interest => interest.event);

    const total = await UserEventInterest.countDocuments({ 
      user: userId,
      event: { $exists: true }
    });

    res.json({
      success: true,
      events: validInterests.map(interest => ({
        interestId: interest._id,
        interestedAt: interest.createdAt,
        event: interest.event
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error("❌ Get interested events error:", err);
    res.status(500).json({
      success: false,
      error: "Server error",
      details: err.message,
    });
  }
};

// ============= SHARE TRACKING CONTROLLER =============

const trackEventShare = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const { shareType = 'link' } = req.body; // 'link', 'whatsapp', 'facebook', 'twitter', 'instagram'

    console.log("📤 Tracking event share:", { eventId, shareType });

    // Verify event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Increment share count
    const updatedEvent = await Event.findByIdAndUpdate(
      eventId,
      { $inc: { "stats.shares": 1 } },
      { new: true }
    );

    console.log("✅ Event share tracked successfully", {
      eventId,
      shareType,
      newShareCount: updatedEvent.stats.shares
    });

    res.json({
      success: true,
      message: "Share tracked successfully",
      eventId,
      shareType,
      shareCount: updatedEvent.stats.shares,
    });

  } catch (err) {
    console.error("❌ Track share error:", err);
    res.status(500).json({
      success: false,
      error: "Server error",
      details: err.message,
    });
  }
};


 module.exports = {
   toggleInterest,
  //  getInterestedEvents,
   checkInterest,
   getUserInterestedEvents,
   trackEventShare
};