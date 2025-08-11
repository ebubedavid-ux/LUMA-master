const mongoose = require("mongoose");
const { Schema } = mongoose;
const validator = require("validator");
const slugify = require("slugify");

const ticketSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ["Free", "Standard", "VIP", "Early Bird", "Paid"], // Example ticket types
    },
    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, "Quantity cannot be negative"],
    },
    sold: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
); // Prevents automatic ID generation for subdocuments

const sessionSchema = new Schema(
  {
    date: {
      type: Date,
      required: [true, "Session date is required"],
      validate: {
        validator: function (v) {
          // allow today or any future day
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          return v >= today;
        },
        message: "Session date must be today or in the future",
      },
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Please use HH:MM format"],
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      validate: {
        validator: function (v) {
          return v > this.startTime;
        },
        message: "End time must be after start time",
      },
    },
    isCancelled: { type: Boolean, default: false },
  },
  { _id: false }
);

const scheduleSchema = new Schema(
  {
    sessions: {
      type: [sessionSchema],
      required: [true, "At least one session is required"],
      validate: {
        validator: function (v) {
          return v.length > 0;
        },
        message: "At least one session is required",
      },
    },
    isRecurring: { type: Boolean, default: false },
    recurrencePattern: {
      type: String,
      enum: ["daily", "weekly", "monthly", null],
      required: function () {
        return this.isRecurring;
      },
    },
  },
  { _id: false }
);

// const scheduleSchema = new Schema({
//   startDate: { type: Date, required: true },
//   endDate: { type: Date },
//   startTime: { type: String },
//   endTime: { type: String },
//   isRecurring: { type: Boolean, default: false },
//   recurrencePattern: {
//     type: String,
//     enum: ['daily', 'weekly', 'monthly', null]
//   },
//   sessions: [sessionSchema] // Array of sessions
// }, { _id: false });

const locationSchema = new Schema(
  {
    venue: {
      type: String,
      required: function () {
        return !this.isOnline;
      },
    },
    address: {
      type: String,
      required: function () {
        return !this.isOnline;
      },
    },
    city: {
      type: String,
      required: function () {
        return !this.isOnline;
      },
    },
    country: {
      type: String,
      required: function () {
        return !this.isOnline;
      },
    },
    coordinates: {
      // For map integration
      type: [Number], // [longitude, latitude]
      index: "2dsphere",
    },
  },
  { _id: false }
);

const onlineDetailsSchema = new Schema(
  {
    platform: {
      type: String,
      enum: ["Zoom", "Google Meet", "Microsoft Teams", "Custom", null],
      default: "Custom",
    },
    link: {
      type: String,
      validate: {
        validator: function (v) {
          return this.isOnline ? validator.isURL(v) : true;
        },
        message: (props) => `${props.value} is not a valid URL!`,
      },
    },
    instructions: String,
  },
  { _id: false }
);

const eventSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description should be at least 50 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Social Nights",
        "Weddings",
        "Birthdays",
        "Burial",
        "Owanbe",
        "Music & Concerts",
        "Health & Wellness",
        "Networking & Social",
        "Family & Kids",
        "Fashion & Beauty",
        "Science & Nature",
        "Film & Media",
        "Charity & Causes",
        "Literature & Books",
        "Gaming & Esports",
        "Home & Garden",
        "Automotive & Motorsports",
        "Pets & Animals",
        "Shopping & Markets",
        "Government & Politics",
        "Religion & Spirituality",
        "Holiday & Seasonal",
        "Comedy & Improv",
        "Workshops & Classes",
        "Outdoor & Recreation",
        "Others",
      ],
    },
    organizer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Organizer is required"],
    },
    schedule: {
      type: scheduleSchema,
      required: [true, "Schedule is required"],
    },
    location: { type: locationSchema },
    onlineDetails: { type: onlineDetailsSchema },
    isOnline: {
      type: Boolean,
      required: true,
      default: false,
    },
    tickets: [ticketSchema],
    banner: {
      type: String,
      required: [true, "Banner image is required"],
    },
    banner2: {
      type: String,
      required: [true, "Organizer image is required"],
    },
    status: {
      type: String,
      enum: ["draft", "published", "pending", "cancelled"],
      default: "draft",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    contact: {
      phone: { type: String },
      email: {
        type: String,
        validate: [validator.isEmail, "Please provide a valid email"],
      },
      whatsapp: { type: String },
    },
    stats: {
      views: { type: Number, default: 0 },
      interested: { type: Number, default: 0 },
      shares: { type: Number, default: 0 },
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true, // Auto-manage createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Middleware to automatically generate slug before saving
eventSchema.pre("save", async function (next) {
  if (!this.isModified("title")) return next();

  this.slug = slugify(this.title, {
    lower: true,
    strict: true,
    remove: /[*+~.()'"!:@]/g,
  });

  // Make slug unique if it already exists
  const slugRegex = new RegExp(`^(${this.slug})((-[0-9]*$)?)$`, "i");
  const eventsWithSlug = await this.constructor.find({ slug: slugRegex });

  if (eventsWithSlug.length) {
    this.slug = `${this.slug}-${eventsWithSlug.length + 1}`;
  }

  next();
});

// Indexes
eventSchema.index({ title: "text", description: "text" }); // Full-text search
eventSchema.index({ "location.city": 1, status: 1 });
eventSchema.index({ "schedule.startDate": 1, status: 1 });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ organizer: 1, status: 1 });
eventSchema.index({ status: 1, "schedule.startDate": 1 });

// Virtuals
eventSchema.virtual("formattedDate").get(function () {
  if (!this.schedule?.startDate) return "";
  return this.schedule.startDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
});

eventSchema.virtual("isUpcoming").get(function () {
  return this.schedule?.startDate > new Date();
});

eventSchema.virtual("ticketsAvailable").get(function () {
  if (!this.tickets?.length) return 0;
  return this.tickets.reduce(
    (sum, ticket) => sum + (ticket.quantity - ticket.sold),
    0
  );
});

// Query helper for active events
eventSchema.query.active = function () {
  return this.where({ status: "published" })
    .where("schedule.startDate")
    .gt(new Date());
};

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;
