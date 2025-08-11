const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return this.provider === "credentials";
      },
      minlength: 6,
      validate: {
        validator: function (v) {
          if (this.provider !== "credentials") return true;
          return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/.test(
            v
          );
        },
        message:
          "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
      },
    },
    country: {
      type: String,
      default: "",
      //required: function () {
       // return this.provider === "credentials";
     // },
      trim: true,
    },
    mobile: {
      type: String,
      default: "",
     // required: function () {
        //return this.provider === "credentials";
     // },
      trim: true,
    },
    bio: {
      type: String,
      default: "",
    },
    notificationPreferences: {
      type: Object,
      default: {
        promotions: true,
        account: true,
        updates: true,
      },
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    profileImage: {
      type: String,
      default: "",
    },
    provider: {
      type: String,
      enum: ["credentials", "google", "facebook"],
      default: "credentials",
      immutable: true,
    },
    socialAuth: {
      google: {
        id: { type: String, sparse: true },
        email: String,
        name: String,
        connected: { type: Boolean, default: false },
      },
      facebook: {
        id: { type: String, sparse: true },
        email: String,
        name: String,
        connected: { type: Boolean, default: false },
      },
    },
    interests: [
      {
        type: String,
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
    ],
    interestsCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    sessionInterestsCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: function () {
        return this.provider !== "credentials"; // Social auth users are verified by default
      },
    },
    verificationOTP: {
      type: String,
      default: undefined,
    },
    verificationExpires: {
      type: Date,
      default: undefined,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    deactivatedAt: {
      type: Date,
      default: null,
    },
    deactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    verificationToken: String,
    verificationExpires: Date,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    lastLogin: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.password;
        delete ret.verificationToken;
        delete ret.verificationExpires;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      },
    },
  }
);

// Indexes
userSchema.index({ email: 1, provider: 1 });
userSchema.index({ email: 1, isVerified: 1 });
userSchema.index({ email: 1, interestsCompleted: 1 });
userSchema.index({ email: 1, sessionInterestsCompleted: 1 });
userSchema.index({ isVerified: 1 });
userSchema.index({ verificationToken: 1 });
userSchema.index({ resetPasswordToken: 1 });

// Password hashing middleware
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  if (this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

// Password comparison method
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
