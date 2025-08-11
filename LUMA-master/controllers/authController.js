const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const cloudinary = require("cloudinary");
const {
  sendVerificationEmail,
  sendOTPEmail,
} = require("../services/emailServices");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// const SUPER_EMAIL    = process.env.SUPER_EMAIL
// const SUPER_PASSWORD = process.env.SUPER_PASSWORD
// const SUPER_NAME     = process.env.SUPER_NAME

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs
  message: "Too many requests from this IP, please try again later",
  skip: (req) => process.env.NODE_ENV === "test", // Skip during tests
});

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const createToken = (user) => {
  const payload = {
    id: user._id.toString(),
    email: user.email,
    isAdmin: user.isAdmin || false,
    provider: user.provider || "credentials",
    interests: user.interests || [],
    interestsCompleted: user.interestsCompleted || false,
    sessionInterestsCompleted: user.sessionInterestsCompleted || false,
    isVerified: user.isVerified || false,
  };

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
};

const signup = async (req, res) => {
  try {
    const { fullname, email, password, confirmPassword, country, mobile } =
      req.body;

    // Validate required fields
    if (
      !fullname ||
      !email ||
      !password ||
      !confirmPassword ||
      !country ||
      !mobile
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: "Email already in use" });
    }

    // Generate email verification token
    // const verificationToken = crypto.randomBytes(32).toString("hex");
    // const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hrs

    // Split fullname
    const [firstName, ...lastNameParts] = fullname.trim().split(" ");
    const lastName = lastNameParts.join(" ");

    // Generate OTP
    const verificationOTP = generateOTP();

    // Create user
    const user = new User({
      fullname: fullname.trim(),
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      password, // Will be hashed by pre-save middleware
      country: country.trim(),
      mobile: mobile.trim(),
      provider: "credentials",
      // verificationToken,
      // verificationExpires,
      isVerified: false,
      verificationOTP,
      verificationExpires: Date.now() + 10 * 60 * 1000, // 10 minutes
      // interestsCompleted: false,
      sessionInterestsCompleted: false,
      interestsCompleted: false, // New flag for redirect logic
    });

    await user.save();

    // Send verification email
    // try {
    //   await sendVerificationEmail(user.email, verificationToken);
    // } catch (emailError) {
    //   console.error("Email sending failed:", emailError);
    // }

    // Send OTP email
    await sendOTPEmail(user.email, verificationOTP, firstName);

    return res.status(201).json({
      success: true,
      message: "Account created! Please check your email to verify.",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
      },
      expiresIn: "10 minutes",
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error("Missing JWT_SECRET in env");

// super-admin creds from your .env
const { SUPER_EMAIL, SUPER_PASSWORD, SUPER_NAME } = process.env;

const signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Basic validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // 2) Super-admin override
    if (email === SUPER_EMAIL) {
      if (password !== SUPER_PASSWORD) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      // Upsert into User so req.user flows downstream
      const superUser = await User.findOneAndUpdate(
        { email: SUPER_EMAIL },
        {
          $setOnInsert: {
            fullname: SUPER_NAME,
            password: await bcrypt.hash(SUPER_PASSWORD, 12),
            isAdmin: true,
            isVerified: true,
            provider: "credentials",
            createdAt: new Date(),
          },
          $set: { lastLogin: new Date() },
        },
        { upsert: true, new: true }
      );

      // Sign JWT
      const token = jwt.sign(
        {
          id: superUser._id.toString(),
          email: superUser.email,
          isAdmin: true,
          role: "super_admin",
        },
        SECRET,
        { expiresIn: "8h" }
      );

      return res.json({
        message: "Super admin login",
        token,
        redirectTo: "/admin/dashboard",
        user: {
          id: superUser._id,
          fullname: superUser.fullname,
          email: superUser.email,
          isAdmin: true,
          isVerified: true,
        },
      });
    }

    // 3) Check for other ENV-based admins (ADMIN*_EMAIL)
    const adminKeys = Object.keys(process.env).filter(
      (k) => k.startsWith("ADMIN") && k.endsWith("_EMAIL")
    );
    for (const key of adminKeys) {
      const prefix = key.replace("_EMAIL", "");
      const adminEmail = process.env[key];
      const adminPassword = process.env[`${prefix}_PASSWORD`];
      const adminName = process.env[`${prefix}_NAME`] || `Admin ${prefix}`;

      if (email === adminEmail) {
        if (password !== adminPassword) {
          return res.status(401).json({ error: "Invalid admin credentials" });
        }
        // Upsert that admin into User
        const adminUser = await User.findOneAndUpdate(
          { email: adminEmail },
          {
            $setOnInsert: {
              fullname: adminName,
              password: await bcrypt.hash(adminPassword, 12),
              isAdmin: true,
              isVerified: true,
              provider: "credentials",
              createdAt: new Date(),
            },
            $set: { lastLogin: new Date() },
          },
          { upsert: true, new: true }
        );

        const token = jwt.sign(
          {
            id: adminUser._id.toString(),
            email: adminUser.email,
            isAdmin: true,
            role: "admin",
          },
          SECRET,
          { expiresIn: "8h" }
        );

        return res.status(200).json({
          message: "Admin authentication successful",
          token,
          redirectTo: "/admin/dashboard",
          user: {
            id: adminUser._id,
            fullname: adminUser.fullname,
            email: adminUser.email,
            isAdmin: true,
            isVerified: true,
          },
        });
      }
    }

    // 4) Regular user login
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // social-only users check
    if (!user.password) {
      return res.status(401).json({
        error: `Please sign in using ${user.provider}`,
        provider: user.provider,
      });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (user.provider === "credentials" && !user.isVerified) {
      return res.status(403).json({
        error: "Please verify your email address to continue",
        // needsVerification: true,
        code: "EMAIL_NOT_VERIFIED",
        email: user.email,
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Decide redirect
    let redirectTo = "/dashboard";
    if (!user.interestsCompleted) redirectTo = "/select-interests";

    const token = jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        isAdmin: user.isAdmin || false,
        role: user.isAdmin ? "admin" : "user",
      },
      SECRET,
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      message: "Authentication successful",
      token,
      redirectTo,
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        isAdmin: user.isAdmin,
        isVerified: user.isVerified,
        interests: user.interests || [],
        interestsCompleted: user.interestsCompleted || false,
      },
    });
  } catch (err) {
    console.error("Signin error:", err);
    return res.status(500).json({
      error: "Authentication failed",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// In verifyEmail function, ensure it redirects to select-interests:
// const verifyEmail = async (req, res) => {
//   try {
//     const { token: verificationToken } = req.params;

//     if (!verificationToken) {
//       return res.status(400).json({ error: "Invalid or missing token" });
//     }

//     const user = await User.findOne({
//       verificationToken,
//       verificationExpires: { $gt: Date.now() },
//     });

//     if (!user) {
//       return res.status(400).json({ error: "Invalid or expired token" });
//     }

//     user.isVerified = true;
//     user.verificationToken = undefined;
//     user.verificationExpires = undefined;
//     await user.save();

//     // ✅ Generate new JWT token with isVerified and interestsCompleted
//     const authToken = createToken(user);

//     return res.status(200).json({
//       success: true,
//       message: "Email verified successfully",
//       token: authToken,
//       redirectTo: user.interestsCompleted ? "/dashboard" : "/select-interests",
//       user: {
//         id: user._id,
//         email: user.email,
//         isVerified: user.isVerified,
//         interestsCompleted: user.interestsCompleted,
//       },
//     });
//   } catch (err) {
//     console.error("Error verifying email:", err.message);
//     return res
//       .status(500)
//       .json({ error: "Server error", details: err.message });
//   }
// };

// const resendVerificationEmail = async (req, res) => {
//   try {
//     const { email } = req.body;

//     if (!email) {
//       return res.status(400).json({ error: "Email is required" });
//     }

//     const user = await User.findOne({ email });

//     if (!user) {
//       // Security: Don't reveal if email exists
//       return res.status(200).json({
//         message: "If the email exists, a verification link has been sent",
//       });
//     }

//     if (user.isVerified) {
//       return res.status(400).json({ error: "Email is already verified" });
//     }

//     // Generate new verification token
//     const verificationToken = crypto.randomBytes(20).toString("hex");
//     user.verificationToken = verificationToken;
//     user.verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
//     await user.save();

//     await sendVerificationEmail(user.email, verificationToken);

//     return res.status(200).json({
//       message: "Verification email resent successfully",
//     });
//   } catch (err) {
//     console.error("Error resending verification email:", err.message);
//     return res
//       .status(500)
//       .json({ error: "Server error", details: err.message });
//   }
// };

const verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      verificationOTP: otp,
      verificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        error: "Invalid or expired OTP. Please request a new one.",
        code: "INVALID_OTP",
      });
    }

    // Mark user as verified
    user.isVerified = true;
    user.verificationOTP = undefined;
    user.verificationExpires = undefined;
    await user.save();

    // Generate JWT token
    const authToken = createToken(user);

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      token: authToken,
      redirectTo: user.interestsCompleted ? "/dashboard" : "/select-interests",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified,
        interestsCompleted: user.interestsCompleted,
      },
    });
  } catch (err) {
    console.error("Error verifying OTP:", err.message);
    return res.status(500).json({
      error: "Server error",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

const sendVerificationOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      // Security: Don't reveal if email exists
      return res.status(200).json({
        message: "If the email exists, an OTP has been sent",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        error: "Email is already verified",
        code: "ALREADY_VERIFIED",
      });
    }

    // Generate new OTP
    const verificationOTP = generateOTP();
    user.verificationOTP = verificationOTP;
    user.verificationExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send OTP email
    await sendOTPEmail(user.email, verificationOTP, user.firstName || "User");

    return res.status(200).json({
      message: "Verification OTP sent successfully",
      expiresIn: "10 minutes",
    });
  } catch (err) {
    console.error("Error sending OTP:", err.message);
    return res.status(500).json({
      error: "Server error",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// const socialAuthController = async (req, res) => {
//   try {
//     const { email, name, provider, providerId } = req.body;

//     if (!email || !name || !provider || !providerId) {
//       return res.status(400).json({ error: "Missing required fields" });
//     }

//     // First try to find existing user
//     let user = await User.findOne({
//       $or: [{ email }, { [`socialAuth.${provider}.id`]: providerId }],
//     });

//     if (user) {
//       // Update existing user
//       user = await User.findOneAndUpdate(
//         { _id: user._id },
//         {
//           $set: {
//             [`socialAuth.${provider}`]: {
//               id: providerId,
//               email,
//               name,
//               connected: true,
//             },
//             lastLogin: new Date(),
//             isVerified: true,
//           },
//         },
//         { new: true, runValidators: true }
//       );
//     } else {
//       // Create new user
//       user = new User({
//         fullname: name,
//         email,
//         provider,
//         socialAuth: {
//           [provider]: {
//             id: providerId,
//             email,
//             name,
//             connected: true,
//           },
//         },
//         isVerified: true,
//         interestsCompleted: false,
//         sessionInterestsCompleted: false,
//         lastLogin: new Date(),
//       });
//       await user.save();
//     }

//     const token = createToken(user);

//     return res.status(200).json({
//       success: true,
//       token,
//       redirectTo: user.interestsCompleted ? "/dashboard" : "/select-interests",
//       user: {
//         id: user._id,
//         email: user.email,
//         fullname: user.fullname,
//         interests: user.interests || [],
//         interestsCompleted: user.interestsCompleted,
//         sessionInterestsCompleted: user.sessionInterestsCompleted,
//       },
//     });
//   } catch (error) {
//     console.error("Social auth error:", error);
//     return res.status(500).json({
//       error: "Internal server error",
//       details:
//         process.env.NODE_ENV === "development" ? error.message : undefined,
//     });
//   }
// };

const socialAuthController = async (req, res) => {
  try {
    const { email, name, provider, providerId, image } = req.body;

    console.log("Social auth request:", { email, provider, providerId });

    // Validate required fields
    if (!email || !provider || !providerId) {
      return res.status(400).json({
        error: "Missing required fields: email, provider, and providerId",
      });
    }

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      console.log("Existing user found:", user.email);

      // Update social provider info if not already set
      if (!user.socialProviders) {
        user.socialProviders = {};
      }

      if (!user.socialProviders[provider]) {
        user.socialProviders[provider] = {
          id: providerId,
          email: email,
        };
      }

      // Update profile image if not set
      if (image && !user.profileImage) {
        user.profileImage = image;
      }

      // Ensure social auth users are verified
      user.isVerified = true;

      await user.save();

      console.log("Updated existing user");
    } else {
      console.log("Creating new user");

      // Split name into first and last name
      const [firstName, ...lastNameParts] = name.split(" ");
      const lastName = lastNameParts.join(" ") || "";
      const mobile = req.body.mobile || "";
      const country = req.body.country || "";


      // Create new user with all required fields
      user = new User({
        fullname: `${firstName} ${lastName}`,
        firstName,
        lastName,
        mobile, // Optionally ask the user to provide mobile later
        country, // Optionally ask the user to provide country later
        email,
        password: await bcrypt.hash(Math.random().toString(36), 10), // Random password for social users
        isVerified: true, // Social auth users are automatically verified
        interestsCompleted: false,
        sessionInterestsCompleted: false,
        profileImage: image,
        socialProviders: {
          [provider]: {
            id: providerId,
            email: email,
          },
        },
      });

      await user.save();
      console.log("Created new user:", user.email);
    }

    // Prepare response
    const responseData = {
      message: "Social authentication successful",
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        interestsCompleted: user.interestsCompleted,
        sessionInterestsCompleted: user.sessionInterestsCompleted,
        profileImage: user.profileImage,
      },
      redirectTo: user.interestsCompleted ? "/dashboard" : "/select-interests",
    };

    console.log("Social auth successful:", {
      userId: user._id,
      interestsCompleted: user.interestsCompleted,
      redirectTo: responseData.redirectTo,
    });

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Social auth error:", error);
    res.status(500).json({
      error: "Internal server error",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ✅ Improved Get User By ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("Fetching user by ID:", id);

    // ✅ Validate ObjectId format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid user ID format" });
    }

    const user = await User.findById(id).select(
      "email fullname isVerified interests interestsCompleted provider socialAuth"
    );

    if (!user) {
      console.log("User not found:", id);
      return res.status(404).json({ error: "User not found" });
    }

    console.log("User found:", user._id);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        fullname: user.fullname,
        isVerified: user.isVerified,
        interests: user.interests || [],
        interestsCompleted: user.interestsCompleted || false,
        provider: user.provider || null,
      },
      // ✅ Add this for debugging
      interestsCompleted: user.interestsCompleted || false,
    });
  } catch (error) {
    console.error("Error fetching user:", error.message);
    res.status(500).json({
      error: "Internal server error",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

const saveUserInterests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interests, skipped } = req.body;

    // Atomic update to ensure all fields are updated together
    const updateResult = await User.updateOne(
      { _id: userId },
      {
        $set: {
          interestsCompleted: true,
          sessionInterestsCompleted: true,
          interests: skipped ? [] : interests,
          updatedAt: new Date(),
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Fetch updated user
    const user = await User.findById(userId).select("-password");

    // Create new token with updated claims
    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: skipped
        ? "Interests selection skipped"
        : "Interests saved successfully",
      token,
      redirectTo: "/dashboard",
      user: {
        id: user._id,
        email: user.email,
        interests: user.interests,
        interestsCompleted: user.interestsCompleted,
        sessionInterestsCompleted: user.sessionInterestsCompleted,
      },
    });
  } catch (error) {
    console.error("Error saving interests:", error);
    return res.status(500).json({
      error: "Internal server error",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(200)
        .json({ message: "If the email exists, a reset link has been sent" });
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // In production: Send password reset email here

    res.status(200).json({
      message: "If the email exists, a reset link has been sent",
      resetToken, // In dev only - remove in production
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// Edit profile (partial update)
const editProfilePartial = async (req, res) => {
  try {
    const userId = req.user.id;
    const updates = { ...req.body };
    if (updates.email) {
      const existing = await User.findOne({ email: updates.email });
      if (existing && existing._id.toString() !== userId) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }
    if (updates.password) {
      // Password validation
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/;
      if (!passwordRegex.test(updates.password)) {
        return res.status(400).json({
          message:
            "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
        });
      }
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    const userObj = user.toObject();
    delete userObj.password;
    res.json({ message: "Profile updated successfully", user: userObj });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Edit profile (full update)
const editProfileFull = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, email, country, phone, password } = req.body;
    if (email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id.toString() !== userId) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }
    const updateData = { fullName, email, country, phone };
    if (password) {
      // Password validation
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({
          message:
            "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
        });
      }
      updateData.password = await bcrypt.hash(password, 10);
    }
    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
      overwrite: true,
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    const userObj = user.toObject();
    delete userObj.password;
    res.json({ message: "Profile fully updated", user: userObj });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete account
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    await User.findByIdAndDelete(userId);
    res.json({ message: "Account deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Logout endpoint
const logout = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(400).json({ message: "Token missing" });

  try {
    const decoded = jwt.decode(token);
    await BlacklistedToken.create({
      token,
      expiresAt: new Date(decoded.exp * 1000),
    });

    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Logout failed" });
  }
};

// fetch user profile image
const getProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("profileImage");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      imageUrl: user.profileImage || null,
    });
  } catch (error) {
    console.error("Profile image error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get recommended events based on user interests
const getRecommendedEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.interests || user.interests.length === 0) {
      return res.status(400).json({ message: "No interests set for user." });
    }
    const events = await require("../models/Event").find({
      category: { $in: user.interests },
      status: "published",
    });
    res.json({ message: "Recommended events fetched successfully", events });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -verificationToken -resetPasswordToken"
    );
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { fullName, phone, bio } = req.body;
    let updateData = {
      fullname: fullName,
      mobile: phone,
      bio,
    };

    if (req.file) {
      // Multer's disk storage already saved the file, we just need the path
      // updateData.profileImage = `/uploads/${req.file.filename}`;
      const fullImageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
      updateData.profileImage = fullImageUrl;
    }

    const user = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        ...user.toObject(),
        imageUrl: user.profileImage, // Ensure this is included
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
};

// Change email
const changeEmail = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: "Incorrect password" });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ error: "Email already in use" });
    }

    user.email = email;
    user.isVerified = false; // Require verification for new email

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    user.verificationToken = verificationToken;
    user.verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    await user.save();

    // Send verification email
    try {
      await sendVerificationEmail(user.email, verificationToken);
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    res.status(200).json({
      message: "Email changed successfully. Please verify your new email.",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Error changing email:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get notification preferences
const getNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "notificationPreferences"
    );
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user.notificationPreferences);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update notification preferences
const updateNotifications = async (req, res) => {
  try {
    const { preferences } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { notificationPreferences: preferences },
      { new: true }
    ).select("notificationPreferences");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "Notification preferences updated",
      preferences: user.notificationPreferences,
    });
  } catch (error) {
    console.error("Error updating notifications:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// @desc    Get user interests
// @route   GET /api/users/:id/interests
// @access  Private
const getUserInterests = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("interests");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "User interests fetched successfully",
      interests: user.interests || [],
    });
  } catch (error) {
    console.error("Get user interests error:", error);
    res.status(500).json({
      message: "Server error",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
};

// @desc    Update user interests
// @route   PUT /api/users/:id/interests
// @access  Private
const updateUserInterests = async (req, res) => {
  try {
    const { interests } = req.body;

    if (!Array.isArray(interests)) {
      return res.status(400).json({ message: "Interests must be an array" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        interests,
        interestsCompleted: true,
        sessionInterestsCompleted: true,
      },
      { new: true }
    ).select("interests interestsCompleted sessionInterestsCompleted");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "User interests updated successfully",
      interests: user.interests,
      interestsCompleted: user.interestsCompleted,
      sessionInterestsCompleted: user.sessionInterestsCompleted,
    });
  } catch (error) {
    console.error("Update user interests error:", error);
    res.status(500).json({
      message: "Server error",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
};

module.exports = {
  authLimiter,
  signup,
  signin,
  // verifyEmail,
  // resendVerificationEmail,
  verifyEmailOTP,
  sendVerificationOTP,
  forgotPassword,
  resetPassword,
  socialAuthController,
  editProfilePartial,
  editProfileFull,
  deleteAccount,
  logout,
  getProfileImage,
  saveUserInterests,
  getRecommendedEvents,
  getUserById,
  getProfile,
  updateProfile,
  changeEmail,
  changePassword,
  getNotifications,
  updateNotifications,
  getUserInterests,
  updateUserInterests,
};
