// // controllers/adminController.js
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const Admin = require("../models/Admin");
// const User = require("../models/User");
// const Event = require("../models/Event");
// const { validationResult } = require("express-validator");

// class AdminController {
//   // Get Super Admin from ENV and hash password if needed
//   static async getSuperAdmin() {
//     const superAdmin = {
//       id: process.env.SUPER_ADMIN_ID,
//       username: process.env.SUPER_ADMIN_USERNAME,
//       email: process.env.SUPER_ADMIN_EMAIL,
//       password: process.env.SUPER_ADMIN_PASSWORD,
//       fullName: process.env.SUPER_ADMIN_FULLNAME,
//       role: "Super Admin",
//       permissions: {
//         dashboardAccess: true,
//         manageUsers: true,
//         manageEvents: true,
//         manageAdmins: true,
//         supportManagement: true,
//         contactManagement: true,
//       },
//       isActive: true,
//       isHardcoded: true,
//       createdAt: new Date("2023-01-01"),
//       lastLogin: null,
//     };

//     // Hash password if it's not already hashed (for first time setup)
//     if (
//       !superAdmin.password.startsWith("$2a$") &&
//       !superAdmin.password.startsWith("$2b$")
//     ) {
//       superAdmin.hashedPassword = await bcrypt.hash(superAdmin.password, 12);
//     } else {
//       superAdmin.hashedPassword = superAdmin.password;
//     }

//     return superAdmin;
//   }

//   // Gateway Login (from user login with special credentials)
//   static async gatewayLogin(req, res) {
//     try {
//       const { email, password } = req.body;

//       // Get gateway credentials from ENV
//       const gatewayEmail = process.env.GATEWAY_EMAIL || "admin@admin.com";
//       const gatewayPassword = process.env.GATEWAY_PASSWORD || "Admin!123";

//       if (email === gatewayEmail && password === gatewayPassword) {
//         return res.json({
//           success: true,
//           redirectTo: "/admin-login",
//           message: "Gateway access granted",
//         });
//       }

//       return res.status(401).json({
//         error: "Invalid gateway credentials",
//       });
//     } catch (error) {
//       console.error("Gateway login error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }

//   // Admin Login
//   static async login(req, res) {
//     try {
//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { email, password } = req.body;

//       // Get super admin from ENV
//       const SUPER_ADMIN = await AdminController.getSuperAdmin();

//       // Check hardcoded super admin first
//       if (email === SUPER_ADMIN.email) {
//         const isValidPassword = await bcrypt.compare(
//           password,
//           SUPER_ADMIN.hashedPassword
//         );

//         if (isValidPassword) {
//           const token = jwt.sign(
//             {
//               id: SUPER_ADMIN.id,
//               email: SUPER_ADMIN.email,
//               role: SUPER_ADMIN.role,
//               permissions: SUPER_ADMIN.permissions,
//             },
//             process.env.JWT_SECRET,
//             { expiresIn: "24h" }
//           );

//           // Update last login (in memory for super admin)
//           SUPER_ADMIN.lastLogin = new Date();

//           return res.json({
//             token,
//             user: {
//               id: SUPER_ADMIN.id,
//               username: SUPER_ADMIN.username,
//               email: SUPER_ADMIN.email,
//               fullName: SUPER_ADMIN.fullName,
//               role: SUPER_ADMIN.role,
//               permissions: SUPER_ADMIN.permissions,
//               lastLogin: SUPER_ADMIN.lastLogin,
//               isHardcoded: true,
//             },
//             redirectTo: "/admin/dashboard",
//           });
//         }
//       }

//       // Check database admins
//       const admin = await Admin.findOne({ email, isActive: true }).select(
//         "+password"
//       );

//       if (!admin) {
//         return res.status(401).json({
//           error: "Invalid credentials or account disabled",
//         });
//       }

//       const isValidPassword = await bcrypt.compare(password, admin.password);
//       if (!isValidPassword) {
//         return res.status(401).json({ error: "Invalid credentials" });
//       }

//       // Update last login
//       admin.lastLogin = new Date();
//       await admin.save();

//       const token = jwt.sign(
//         {
//           id: admin._id,
//           email: admin.email,
//           role: admin.role,
//           permissions: admin.permissions,
//         },
//         process.env.JWT_SECRET,
//         { expiresIn: "24h" }
//       );

//       res.json({
//         token,
//         user: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           permissions: admin.permissions,
//           lastLogin: admin.lastLogin,
//           isHardcoded: false,
//         },
//         redirectTo: "/admin/dashboard",
//       });
//     } catch (error) {
//       console.error("Admin login error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }

//   // Get Dashboard Stats
//   static async getDashboardStats(req, res) {
//     try {
//       const [totalUsers, totalEvents, publishedEvents, draftEvents] =
//         await Promise.all([
//           User.countDocuments({ isActive: true }),
//           Event.countDocuments(),
//           Event.countDocuments({ status: "published" }),
//           Event.countDocuments({ status: { $in: ["draft", "pending"] } }),
//         ]);

//       // Get recent stats (last 7 days)
//       const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//       const [recentUsers, recentEvents] = await Promise.all([
//         User.countDocuments({
//           createdAt: { $gte: sevenDaysAgo },
//           isActive: true,
//         }),
//         Event.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
//       ]);

//       res.json({
//         totalUsers,
//         totalEvents,
//         publishedEvents,
//         draftEvents,
//         recentUsers,
//         recentEvents,
//       });
//     } catch (error) {
//       console.error("Dashboard stats error:", error);
//       res.status(500).json({ error: "Failed to fetch dashboard statistics" });
//     }
//   }

//   // Get All Admins
//   static async getAdmins(req, res) {
//     try {
//       const dbAdmins = await Admin.find({ isActive: true }).select("-password");
//       const SUPER_ADMIN = await AdminController.getSuperAdmin();

//       // Include super admin from ENV
//       const allAdmins = [
//         {
//           id: SUPER_ADMIN.id,
//           username: SUPER_ADMIN.username,
//           email: SUPER_ADMIN.email,
//           fullName: SUPER_ADMIN.fullName,
//           role: SUPER_ADMIN.role,
//           permissions: SUPER_ADMIN.permissions,
//           isActive: SUPER_ADMIN.isActive,
//           isHardcoded: SUPER_ADMIN.isHardcoded,
//           createdAt: SUPER_ADMIN.createdAt,
//           lastLogin: SUPER_ADMIN.lastLogin,
//         },
//         ...dbAdmins.map((admin) => ({
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           permissions: admin.permissions,
//           isActive: admin.isActive,
//           isHardcoded: false,
//           createdAt: admin.createdAt,
//           lastLogin: admin.lastLogin,
//         })),
//       ];

//       res.json({ admins: allAdmins });
//     } catch (error) {
//       console.error("Get admins error:", error);
//       res.status(500).json({ error: "Failed to fetch admins" });
//     }
//   }

//   // Create Admin (Super Admin or admins with manageAdmins permission)
//   static async createAdmin(req, res) {
//     try {
//       // Check if user has permission to manage admins
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to create admins" });
//       }

//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { username, email, password, fullName, role, permissions } =
//         req.body;

//       // Check if admin already exists
//       const existingAdmin = await Admin.findOne({
//         $or: [{ email }, { username }],
//       });

//       if (existingAdmin) {
//         return res
//           .status(400)
//           .json({ error: "Admin with this email or username already exists" });
//       }

//       let createdByObjectId = null;

//       // Handle different cases for who's creating the admin
//       if (req.admin.id === "super_admin_001") {
//         // If it's the hardcoded super admin, find their database document
//         const superAdminDoc = await Admin.findOne({
//           username: "super_admin_001",
//         });
//         if (superAdminDoc) {
//           createdByObjectId = superAdminDoc._id;
//         }
//         // If super admin doc doesn't exist, createdBy remains null
//       } else {
//         // For regular database admins, use their ObjectId directly
//         const authenticatedAdmin = await Admin.findById(req.admin.id);
//         if (authenticatedAdmin) {
//           createdByObjectId = authenticatedAdmin._id;
//         }
//       }

//       // Create new admin
//       const newAdmin = new Admin({
//         username,
//         email,
//         password, // Will be hashed by pre-save middleware
//         fullName,
//         role,
//         permissions: permissions || AdminController.getDefaultPermissions(role),
//         isActive: true,
//         createdBy: createdByObjectId,
//         lastLogin: null,
//         createdAt: new Date(),
//       });

//       await newAdmin.save();

//       // Return admin without password
//       const adminResponse = {
//         id: newAdmin._id,
//         username: newAdmin.username,
//         email: newAdmin.email,
//         fullName: newAdmin.fullName,
//         role: newAdmin.role,
//         permissions: newAdmin.permissions,
//         isActive: newAdmin.isActive,
//         createdAt: newAdmin.createdAt,
//       };

//       res.status(201).json({
//         message: "Admin created successfully",
//         admin: adminResponse,
//       });
//     } catch (error) {
//       console.error("Create admin error:", error);
//       res.status(500).json({ error: "Failed to create admin" });
//     }
//   }

//   // Update Admin
//   static async updateAdmin(req, res) {
//     try {
//       const { adminId } = req.params;
//       const SUPER_ADMIN = await AdminController.getSuperAdmin();

//       // Prevent update of super admin
//       if (adminId === SUPER_ADMIN.id) {
//         return res
//           .status(403)
//           .json({ error: "Cannot update super admin from ENV" });
//       }

//       // Prevent updating own role/permissions
//       if (adminId === req.admin.id && (req.body.role || req.body.permissions)) {
//         return res
//           .status(403)
//           .json({ error: "You cannot modify your own role or permissions" });
//       }

//       // Check permissions
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to update admins" });
//       }

//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { username, email, fullName, role, isActive } = req.body;

//       const admin = await Admin.findById(adminId);
//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       // Apply updates
//       if (username) admin.username = username;
//       if (email) admin.email = email;
//       if (fullName) admin.fullName = fullName;
//       if (role) admin.role = role;
//       if (typeof isActive === "boolean") admin.isActive = isActive;

//       await admin.save();

//       res.json({
//         message: "Admin updated successfully",
//         admin: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           isActive: admin.isActive,
//         },
//       });
//     } catch (error) {
//       console.error("Update admin error:", error);
//       res.status(500).json({ error: "Failed to update admin" });
//     }
//   }

//   // Delete Admin
//   static async deleteAdmin(req, res) {
//     try {
//       const { adminId } = req.params;
//       const SUPER_ADMIN = await AdminController.getSuperAdmin();

//       // Check if user has permission to manage admins
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete admins" });
//       }

//       // Prevent deletion of super admin
//       if (adminId === SUPER_ADMIN.id) {
//         return res.status(403).json({ error: "Cannot delete super admin" });
//       }

//       // Prevent self-deletion
//       if (adminId === req.admin.id) {
//         return res
//           .status(403)
//           .json({ error: "Cannot delete your own account" });
//       }

//       const deletedAdmin = await Admin.findByIdAndDelete(adminId);

//       if (!deletedAdmin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       res.json({ message: "Admin deleted successfully" });
//     } catch (error) {
//       console.error("Delete admin error:", error);
//       res.status(500).json({ error: "Failed to delete admin" });
//     }
//   }

//   // Get Users (for user management)
//   static async getUsers(req, res) {
//     try {
//       // Check permissions
//       if (!req.admin.permissions.manageUsers) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to view users" });
//       }

//       const page = parseInt(req.query.page) || 1;
//       const limit = parseInt(req.query.limit) || 10;
//       const search = req.query.search || "";

//       const query = {
//         isActive: true, // Only show active users
//         ...(search && {
//           $or: [
//             { fullName: { $regex: search, $options: "i" } },
//             { email: { $regex: search, $options: "i" } },
//           ],
//         }),
//       };

//       const users = await User.find(query)
//         .select("-password")
//         .sort({ createdAt: -1 })
//         .limit(limit * 1)
//         .skip((page - 1) * limit);

//       const totalUsers = await User.countDocuments(query);

//       res.json({
//         users,
//         totalPages: Math.ceil(totalUsers / limit),
//         currentPage: page,
//         totalUsers,
//       });
//     } catch (error) {
//       console.error("Get users error:", error);
//       res.status(500).json({ error: "Failed to fetch users" });
//     }
//   }

//   // Delete/Deactivate User
//   static async deleteUser(req, res) {
//     try {
//       const { userId } = req.params;

//       // Check permissions
//       if (!req.admin.permissions.manageUsers) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete users" });
//       }

//       const user = await User.findByIdAndUpdate(
//         userId,
//         {
//           isActive: false,
//           deactivatedAt: new Date(),
//           deactivatedBy: req.admin.id,
//         },
//         { new: true }
//       );

//       if (!user) {
//         return res.status(404).json({ error: "User not found" });
//       }

//       res.json({ message: "User deactivated successfully" });
//     } catch (error) {
//       console.error("Delete user error:", error);
//       res.status(500).json({ error: "Failed to deactivate user" });
//     }
//   }

//   // Get Events (for event management)
//   static async getEvents(req, res) {
//     try {
//       // Check permissions - allow view for most roles, edit only for event managers
//       const canView =
//         req.admin.permissions.manageEvents ||
//         req.admin.permissions.dashboardAccess;

//       if (!canView) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to view events" });
//       }

//       const page = parseInt(req.query.page) || 1;
//       const limit = parseInt(req.query.limit) || 10;
//       const status = req.query.status || "";
//       const search = req.query.search || "";

//       let query = {};

//       if (status && status !== "all") {
//         query.status = status;
//       }

//       if (search) {
//         query.$or = [
//           { title: { $regex: search, $options: "i" } },
//           { category: { $regex: search, $options: "i" } },
//         ];
//       }

//       const events = await Event.find(query)
//         .populate("organizer", "fullName email")
//         .sort({ createdAt: -1 })
//         .limit(limit * 1)
//         .skip((page - 1) * limit);

//       const totalEvents = await Event.countDocuments(query);

//       res.json({
//         events,
//         totalPages: Math.ceil(totalEvents / limit),
//         currentPage: page,
//         totalEvents,
//         canEdit: req.admin.permissions.manageEvents,
//       });
//     } catch (error) {
//       console.error("Get events error:", error);
//       res.status(500).json({ error: "Failed to fetch events" });
//     }
//   }

//   // Update Event Status
//   static async updateEventStatus(req, res) {
//     try {
//       const { eventId } = req.params;
//       const { status } = req.body;

//       // Check permissions
//       if (!req.admin.permissions.manageEvents) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to edit events" });
//       }

//       const event = await Event.findByIdAndUpdate(
//         eventId,
//         {
//           status,
//           updatedBy: req.admin.id,
//           updatedAt: new Date(),
//         },
//         { new: true }
//       );

//       if (!event) {
//         return res.status(404).json({ error: "Event not found" });
//       }

//       res.json({ message: "Event status updated successfully", event });
//     } catch (error) {
//       console.error("Update event status error:", error);
//       res.status(500).json({ error: "Failed to update event status" });
//     }
//   }

//   // Delete Event
//   static async deleteEvent(req, res) {
//     try {
//       const { eventId } = req.params;

//       // Check permissions
//       if (!req.admin.permissions.manageEvents) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete events" });
//       }

//       const event = await Event.findByIdAndDelete(eventId);

//       if (!event) {
//         return res.status(404).json({ error: "Event not found" });
//       }

//       res.json({ message: "Event deleted successfully" });
//     } catch (error) {
//       console.error("Delete event error:", error);
//       res.status(500).json({ error: "Failed to delete event" });
//     }
//   }

//   // Get Admin Profile
//   static async getProfile(req, res) {
//     try {
//       const SUPER_ADMIN = await AdminController.getSuperAdmin();

//       if (req.admin.id === SUPER_ADMIN.id) {
//         return res.json({
//           profile: {
//             id: SUPER_ADMIN.id,
//             username: SUPER_ADMIN.username,
//             email: SUPER_ADMIN.email,
//             fullName: SUPER_ADMIN.fullName,
//             role: SUPER_ADMIN.role,
//             permissions: SUPER_ADMIN.permissions,
//             isActive: SUPER_ADMIN.isActive,
//             isHardcoded: SUPER_ADMIN.isHardcoded,
//             createdAt: SUPER_ADMIN.createdAt,
//             lastLogin: SUPER_ADMIN.lastLogin,
//           },
//         });
//       }

//       const admin = await Admin.findById(req.admin.id).select("-password");

//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       res.json({ profile: admin });
//     } catch (error) {
//       console.error("Get profile error:", error);
//       res.status(500).json({ error: "Failed to fetch profile" });
//     }
//   }

//   // Update Admin Profile
//   static async updateProfile(req, res) {
//     try {
//       const { fullName, email, currentPassword, newPassword } = req.body;
//       const SUPER_ADMIN = await AdminController.getSuperAdmin();

//       if (req.admin.id === SUPER_ADMIN.id) {
//         return res.status(403).json({
//           error: "Cannot update super admin profile through dashboard",
//         });
//       }

//       const admin = await Admin.findById(req.admin.id).select("+password");

//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       // Verify current password if updating password
//       if (newPassword) {
//         if (!currentPassword) {
//           return res.status(400).json({ error: "Current password required" });
//         }

//         const isCurrentPasswordValid = await bcrypt.compare(
//           currentPassword,
//           admin.password
//         );
//         if (!isCurrentPasswordValid) {
//           return res
//             .status(400)
//             .json({ error: "Current password is incorrect" });
//         }

//         admin.password = await bcrypt.hash(newPassword, 12);
//       }

//       // Update other fields
//       if (fullName) admin.fullName = fullName;
//       if (email) admin.email = email;

//       await admin.save();

//       res.json({
//         message: "Profile updated successfully",
//         admin: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//         },
//       });
//     } catch (error) {
//       console.error("Update profile error:", error);
//       res.status(500).json({ error: "Failed to update profile" });
//     }
//   }

//   // Helper method to get default permissions based on role
//   static getDefaultPermissions(role) {
//     const basePermissions = { dashboardAccess: true };

//     switch (role) {
//       case "Super Admin":
//         return {
//           ...basePermissions,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true,
//         };
//       case "User Manager":
//         return { ...basePermissions, manageUsers: true };
//       case "Event Manager":
//         return { ...basePermissions, manageEvents: true };
//       case "Support Manager":
//         return { ...basePermissions, supportManagement: true };
//       case "Contact Manager":
//         return { ...basePermissions, contactManagement: true };
//       default:
//         return basePermissions;
//     }
//   }

//   // Logout
//   static async logout(req, res) {
//     try {
//       // In a more sophisticated setup, you might want to blacklist the token
//       res.json({ message: "Logged out successfully" });
//     } catch (error) {
//       console.error("Logout error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }
// }

// module.exports = AdminController;

// // controllers/adminController.js
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const Admin = require("../models/Admin");
// const User = require("../models/User");
// const Event = require("../models/Event");
// const { validationResult } = require("express-validator");

// class AdminController {
//   // Get Super Admin from database (replaces hardcoded version)
//   static async getSuperAdmin() {
//     try {
//       const superAdmin = await Admin.findOne({
//         username: 'super_admin_001',
//         role: 'Super Admin'
//       });

//       if (!superAdmin) {
//         throw new Error('Super admin not found in database. Please ensure super admin is created on startup.');
//       }

//       return superAdmin;
//     } catch (error) {
//       console.error('Error getting super admin:', error);
//       throw error;
//     }
//   }

//   // Gateway Login (from user login with special credentials)
//   static async gatewayLogin(req, res) {
//     try {
//       const { email, password } = req.body;

//       // Get gateway credentials from ENV
//       const gatewayEmail = process.env.GATEWAY_EMAIL || "admin@admin.com";
//       const gatewayPassword = process.env.GATEWAY_PASSWORD || "Admin!123";

//       if (email === gatewayEmail && password === gatewayPassword) {
//         return res.json({
//           success: true,
//           redirectTo: "/admin-login",
//           message: "Gateway access granted",
//         });
//       }

//       return res.status(401).json({
//         error: "Invalid gateway credentials",
//       });
//     } catch (error) {
//       console.error("Gateway login error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }

//   // Admin Login - Database only (no hardcoded super admin)
//   static async login(req, res) {
//     try {
//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { email, password } = req.body;

//       // Check database admins (including super admin)
//       const admin = await Admin.findOne({ email, isActive: true }).select("+password");

//       if (!admin) {
//         return res.status(401).json({
//           error: "Invalid credentials or account disabled",
//         });
//       }

//       const isValidPassword = await bcrypt.compare(password, admin.password);
//       if (!isValidPassword) {
//         return res.status(401).json({ error: "Invalid credentials" });
//       }

//       // Update last login
//       admin.lastLogin = new Date();
//       await admin.save();

//       const token = jwt.sign(
//         {
//           id: admin._id,
//           email: admin.email,
//           role: admin.role,
//           permissions: admin.permissions,
//         },
//         process.env.JWT_SECRET,
//         { expiresIn: "24h" }
//       );

//       res.json({
//         token,
//         user: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           permissions: admin.permissions,
//           lastLogin: admin.lastLogin,
//           isHardcoded: false, // All admins are now from database
//         },
//         redirectTo: "/admin/dashboard",
//       });
//     } catch (error) {
//       console.error("Admin login error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }

//   // Get Dashboard Stats
//   static async getDashboardStats(req, res) {
//     try {
//       const [totalUsers, totalEvents, publishedEvents, draftEvents] =
//         await Promise.all([
//           User.countDocuments({ isActive: true }),
//           Event.countDocuments(),
//           Event.countDocuments({ status: "published" }),
//           Event.countDocuments({ status: { $in: ["draft", "pending"] } }),
//         ]);

//       // Get recent stats (last 7 days)
//       const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//       const [recentUsers, recentEvents] = await Promise.all([
//         User.countDocuments({
//           createdAt: { $gte: sevenDaysAgo },
//           isActive: true,
//         }),
//         Event.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
//       ]);

//       res.json({
//         totalUsers,
//         totalEvents,
//         publishedEvents,
//         draftEvents,
//         recentUsers,
//         recentEvents,
//       });
//     } catch (error) {
//       console.error("Dashboard stats error:", error);
//       res.status(500).json({ error: "Failed to fetch dashboard statistics" });
//     }
//   }

//   // Get All Admins - Database only
//   static async getAdmins(req, res) {
//     try {
//       const dbAdmins = await Admin.find({ isActive: true }).select("-password");

//       const allAdmins = dbAdmins.map((admin) => ({
//         id: admin._id,
//         username: admin.username,
//         email: admin.email,
//         fullName: admin.fullName,
//         role: admin.role,
//         permissions: admin.permissions,
//         isActive: admin.isActive,
//         isHardcoded: false,
//         createdAt: admin.createdAt,
//         lastLogin: admin.lastLogin,
//       }));

//       res.json({ admins: allAdmins });
//     } catch (error) {
//       console.error("Get admins error:", error);
//       res.status(500).json({ error: "Failed to fetch admins" });
//     }
//   }

//   // Create Admin
//   static async createAdmin(req, res) {
//     try {
//       // Check if user has permission to manage admins
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to create admins" });
//       }

//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { username, email, password, fullName, role, permissions } = req.body;

//       // Check if admin already exists
//       const existingAdmin = await Admin.findOne({
//         $or: [{ email }, { username }],
//       });

//       if (existingAdmin) {
//         return res
//           .status(400)
//           .json({ error: "Admin with this email or username already exists" });
//       }

//       // Get the authenticated admin's ObjectId
//       const authenticatedAdmin = await Admin.findById(req.admin.id);
//       if (!authenticatedAdmin) {
//         return res.status(404).json({ message: "Authenticated admin not found" });
//       }

//       // Create new admin
//       const newAdmin = new Admin({
//         username,
//         email,
//         password, // Will be hashed by pre-save middleware
//         fullName,
//         role,
//         permissions: permissions || AdminController.getDefaultPermissions(role),
//         isActive: true,
//         createdBy: authenticatedAdmin._id,
//         lastLogin: null,
//         createdAt: new Date(),
//       });

//       await newAdmin.save();

//       // Return admin without password
//       const adminResponse = {
//         id: newAdmin._id,
//         username: newAdmin.username,
//         email: newAdmin.email,
//         fullName: newAdmin.fullName,
//         role: newAdmin.role,
//         permissions: newAdmin.permissions,
//         isActive: newAdmin.isActive,
//         createdAt: newAdmin.createdAt,
//       };

//       res.status(201).json({
//         message: "Admin created successfully",
//         admin: adminResponse,
//       });
//     } catch (error) {
//       console.error("Create admin error:", error);
//       res.status(500).json({ error: "Failed to create admin" });
//     }
//   }

//   // Update Admin
//   static async updateAdmin(req, res) {
//     try {
//       const { adminId } = req.params;

//       // Get super admin to prevent updates
//       const superAdmin = await AdminController.getSuperAdmin();

//       // Prevent update of super admin by other admins (but allow self-update)
//       if (adminId === superAdmin._id.toString() && req.admin.id !== superAdmin._id.toString()) {
//         return res
//           .status(403)
//           .json({ error: "Cannot update super admin account" });
//       }

//       // Prevent updating own role/permissions unless you're super admin
//       if (adminId === req.admin.id &&
//           (req.body.role || req.body.permissions) &&
//           req.admin.id !== superAdmin._id.toString()) {
//         return res
//           .status(403)
//           .json({ error: "You cannot modify your own role or permissions" });
//       }

//       // Check permissions
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to update admins" });
//       }

//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { username, email, fullName, role, isActive } = req.body;

//       const admin = await Admin.findById(adminId);
//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       // Apply updates
//       if (username) admin.username = username;
//       if (email) admin.email = email;
//       if (fullName) admin.fullName = fullName;
//       if (role) admin.role = role;
//       if (typeof isActive === "boolean") admin.isActive = isActive;

//       await admin.save();

//       res.json({
//         message: "Admin updated successfully",
//         admin: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           isActive: admin.isActive,
//         },
//       });
//     } catch (error) {
//       console.error("Update admin error:", error);
//       res.status(500).json({ error: "Failed to update admin" });
//     }
//   }

//   // Delete Admin
//   static async deleteAdmin(req, res) {
//     try {
//       const { adminId } = req.params;

//       // Get super admin to prevent deletion
//       const superAdmin = await AdminController.getSuperAdmin();

//       // Check if user has permission to manage admins
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete admins" });
//       }

//       // Prevent deletion of super admin
//       if (adminId === superAdmin._id.toString()) {
//         return res.status(403).json({ error: "Cannot delete super admin" });
//       }

//       // Prevent self-deletion
//       if (adminId === req.admin.id) {
//         return res
//           .status(403)
//           .json({ error: "Cannot delete your own account" });
//       }

//       const deletedAdmin = await Admin.findByIdAndDelete(adminId);

//       if (!deletedAdmin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       res.json({ message: "Admin deleted successfully" });
//     } catch (error) {
//       console.error("Delete admin error:", error);
//       res.status(500).json({ error: "Failed to delete admin" });
//     }
//   }

//   // Get Users (for user management)
//   static async getUsers(req, res) {
//     try {
//       // Check permissions
//       if (!req.admin.permissions.manageUsers) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to view users" });
//       }

//       const page = parseInt(req.query.page) || 1;
//       const limit = parseInt(req.query.limit) || 10;
//       const search = req.query.search || "";

//       const query = {
//         isActive: true, // Only show active users
//         ...(search && {
//           $or: [
//             { fullName: { $regex: search, $options: "i" } },
//             { email: { $regex: search, $options: "i" } },
//           ],
//         }),
//       };

//       const users = await User.find(query)
//         .select("-password")
//         .sort({ createdAt: -1 })
//         .limit(limit * 1)
//         .skip((page - 1) * limit);

//       const totalUsers = await User.countDocuments(query);

//       res.json({
//         users,
//         totalPages: Math.ceil(totalUsers / limit),
//         currentPage: page,
//         totalUsers,
//       });
//     } catch (error) {
//       console.error("Get users error:", error);
//       res.status(500).json({ error: "Failed to fetch users" });
//     }
//   }

//   // Delete/Deactivate User
//   static async deleteUser(req, res) {
//     try {
//       const { userId } = req.params;

//       // Check permissions
//       if (!req.admin.permissions.manageUsers) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete users" });
//       }

//       const user = await User.findByIdAndUpdate(
//         userId,
//         {
//           isActive: false,
//           deactivatedAt: new Date(),
//           deactivatedBy: req.admin.id,
//         },
//         { new: true }
//       );

//       if (!user) {
//         return res.status(404).json({ error: "User not found" });
//       }

//       res.json({ message: "User deactivated successfully" });
//     } catch (error) {
//       console.error("Delete user error:", error);
//       res.status(500).json({ error: "Failed to deactivate user" });
//     }
//   }

//   // Get Events (for event management)
//   static async getEvents(req, res) {
//     try {
//       // Check permissions - allow view for most roles, edit only for event managers
//       const canView =
//         req.admin.permissions.manageEvents ||
//         req.admin.permissions.dashboardAccess;

//       if (!canView) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to view events" });
//       }

//       const page = parseInt(req.query.page) || 1;
//       const limit = parseInt(req.query.limit) || 10;
//       const status = req.query.status || "";
//       const search = req.query.search || "";

//       let query = {};

//       if (status && status !== "all") {
//         query.status = status;
//       }

//       if (search) {
//         query.$or = [
//           { title: { $regex: search, $options: "i" } },
//           { category: { $regex: search, $options: "i" } },
//         ];
//       }

//       const events = await Event.find(query)
//         .populate("organizer", "fullName email")
//         .sort({ createdAt: -1 })
//         .limit(limit * 1)
//         .skip((page - 1) * limit);

//       const totalEvents = await Event.countDocuments(query);

//       res.json({
//         events,
//         totalPages: Math.ceil(totalEvents / limit),
//         currentPage: page,
//         totalEvents,
//         canEdit: req.admin.permissions.manageEvents,
//       });
//     } catch (error) {
//       console.error("Get events error:", error);
//       res.status(500).json({ error: "Failed to fetch events" });
//     }
//   }

//   // Update Event Status
//   static async updateEventStatus(req, res) {
//     try {
//       const { eventId } = req.params;
//       const { status } = req.body;

//       // Check permissions
//       if (!req.admin.permissions.manageEvents) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to edit events" });
//       }

//       const event = await Event.findByIdAndUpdate(
//         eventId,
//         {
//           status,
//           updatedBy: req.admin.id,
//           updatedAt: new Date(),
//         },
//         { new: true }
//       );

//       if (!event) {
//         return res.status(404).json({ error: "Event not found" });
//       }

//       res.json({ message: "Event status updated successfully", event });
//     } catch (error) {
//       console.error("Update event status error:", error);
//       res.status(500).json({ error: "Failed to update event status" });
//     }
//   }

//   // Delete Event
//   static async deleteEvent(req, res) {
//     try {
//       const { eventId } = req.params;

//       // Check permissions
//       if (!req.admin.permissions.manageEvents) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete events" });
//       }

//       const event = await Event.findByIdAndDelete(eventId);

//       if (!event) {
//         return res.status(404).json({ error: "Event not found" });
//       }

//       res.json({ message: "Event deleted successfully" });
//     } catch (error) {
//       console.error("Delete event error:", error);
//       res.status(500).json({ error: "Failed to delete event" });
//     }
//   }

//   // Get Admin Profile
//   static async getProfile(req, res) {
//     try {
//       const admin = await Admin.findById(req.admin.id).select("-password");

//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       res.json({
//         profile: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           permissions: admin.permissions,
//           isActive: admin.isActive,
//           isHardcoded: false,
//           createdAt: admin.createdAt,
//           lastLogin: admin.lastLogin,
//         }
//       });
//     } catch (error) {
//       console.error("Get profile error:", error);
//       res.status(500).json({ error: "Failed to fetch profile" });
//     }
//   }

//   // Update Admin Profile - Now works for all admins including super admin
//   static async updateProfile(req, res) {
//     try {
//       const { fullName, email, currentPassword, newPassword } = req.body;

//       const admin = await Admin.findById(req.admin.id).select("+password");

//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       // Verify current password if updating password
//       if (newPassword) {
//         if (!currentPassword) {
//           return res.status(400).json({ error: "Current password required" });
//         }

//         const isCurrentPasswordValid = await bcrypt.compare(
//           currentPassword,
//           admin.password
//         );
//         if (!isCurrentPasswordValid) {
//           return res
//             .status(400)
//             .json({ error: "Current password is incorrect" });
//         }

//         admin.password = await bcrypt.hash(newPassword, 12);
//         console.log("🔐 Password updated for admin:", admin.username);
//       }

//       // Update other fields
//       if (fullName) admin.fullName = fullName;
//       if (email) admin.email = email;

//       await admin.save();

//       res.json({
//         message: "Profile updated successfully",
//         admin: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//         },
//       });
//     } catch (error) {
//       console.error("Update profile error:", error);
//       res.status(500).json({ error: "Failed to update profile" });
//     }
//   }

//   // Helper method to get default permissions based on role
//   static getDefaultPermissions(role) {
//     const basePermissions = { dashboardAccess: true };

//     switch (role) {
//       case "Super Admin":
//         return {
//           ...basePermissions,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true,
//         };
//       case "User Manager":
//         return { ...basePermissions, manageUsers: true };
//       case "Event Manager":
//         return { ...basePermissions, manageEvents: true };
//       case "Support Manager":
//         return { ...basePermissions, supportManagement: true };
//       case "Contact Manager":
//         return { ...basePermissions, contactManagement: true };
//       default:
//         return basePermissions;
//     }
//   }

//   // Logout
//   static async logout(req, res) {
//     try {
//       // In a more sophisticated setup, you might want to blacklist the token
//       res.json({ message: "Logged out successfully" });
//     } catch (error) {
//       console.error("Logout error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }
// }

// module.exports = AdminController;

// // controllers/adminController.js
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const Admin = require("../models/Admin");
// const User = require("../models/User");
// const Event = require("../models/Event");
// const { validationResult } = require("express-validator");

// class AdminController {
//   // Get Super Admin from database (no more hardcoded)
//   static async getSuperAdmin() {
//     try {
//       const superAdmin = await Admin.findOne({
//         role: 'Super Admin',
//         isActive: true
//       }).sort({ createdAt: 1 }); // Get the first created super admin

//       if (!superAdmin) {
//         throw new Error('Super admin not found in database. Please run the setup script.');
//       }

//       return superAdmin;
//     } catch (error) {
//       console.error('Error getting super admin:', error);
//       throw error;
//     }
//   }

//   // Gateway Login (from user login with special credentials)
//   static async gatewayLogin(req, res) {
//     try {
//       const { email, password } = req.body;

//       // Get gateway credentials from ENV
//       const gatewayEmail = process.env.GATEWAY_EMAIL || "admin@admin.com";
//       const gatewayPassword = process.env.GATEWAY_PASSWORD || "Admin!123";

//       if (email === gatewayEmail && password === gatewayPassword) {
//         return res.json({
//           success: true,
//           redirectTo: "/admin-login",
//           message: "Gateway access granted",
//         });
//       }

//       return res.status(401).json({
//         error: "Invalid gateway credentials",
//       });
//     } catch (error) {
//       console.error("Gateway login error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }

//   // Admin Login - Database only (no hardcoded super admin)
//   static async login(req, res) {
//     try {
//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { email, password } = req.body;

//       console.log('🔍 Admin login attempt:', email);

//       // Find admin in database (including super admin)
//       const admin = await Admin.findOne({
//         email: email.toLowerCase().trim(),
//         isActive: true
//       }).select("+password");

//       if (!admin) {
//         console.log('❌ Admin not found or inactive:', email);
//         return res.status(401).json({
//           error: "Invalid credentials or account disabled",
//         });
//       }

//       console.log('👤 Admin found:', admin.username, admin.role);

//       // Verify password
//       const isValidPassword = await bcrypt.compare(password, admin.password);
//       if (!isValidPassword) {
//         console.log('❌ Invalid password for:', email);
//         return res.status(401).json({ error: "Invalid credentials" });
//       }

//       console.log('✅ Password verified for:', admin.username);

//       // Update last login
//       admin.lastLogin = new Date();
//       await admin.save();

//       // Generate JWT token
//       const token = jwt.sign(
//         {
//           id: admin._id,
//           email: admin.email,
//           role: admin.role,
//           permissions: admin.permissions,
//         },
//         process.env.JWT_SECRET,
//         { expiresIn: "24h" }
//       );

//       console.log('🎯 Admin login successful:', admin.username);

//       res.json({
//         token,
//         user: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           permissions: admin.permissions,
//           lastLogin: admin.lastLogin,
//           isHardcoded: false, // All admins are now from database
//         },
//         redirectTo: "/admin/dashboard",
//       });
//     } catch (error) {
//       console.error("Admin login error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }

//   // Get Dashboard Stats
//   static async getDashboardStats(req, res) {
//     try {
//       const [totalUsers, totalEvents, publishedEvents, draftEvents] =
//         await Promise.all([
//           User.countDocuments({ isActive: true }),
//           Event.countDocuments(),
//           Event.countDocuments({ status: "published" }),
//           Event.countDocuments({ status: { $in: ["draft", "pending"] } }),
//         ]);

//       // Get recent stats (last 7 days)
//       const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//       const [recentUsers, recentEvents] = await Promise.all([
//         User.countDocuments({
//           createdAt: { $gte: sevenDaysAgo },
//           isActive: true,
//         }),
//         Event.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
//       ]);

//       res.json({
//         totalUsers,
//         totalEvents,
//         publishedEvents,
//         draftEvents,
//         recentUsers,
//         recentEvents,
//       });
//     } catch (error) {
//       console.error("Dashboard stats error:", error);
//       res.status(500).json({ error: "Failed to fetch dashboard statistics" });
//     }
//   }

//   // Get All Admins - Database only
//   static async getAdmins(req, res) {
//     try {
//       const dbAdmins = await Admin.find({ isActive: true }).select("-password").sort({ createdAt: -1 });

//       const allAdmins = dbAdmins.map((admin) => ({
//         id: admin._id,
//         username: admin.username,
//         email: admin.email,
//         fullName: admin.fullName,
//         role: admin.role,
//         permissions: admin.permissions,
//         isActive: admin.isActive,
//         isHardcoded: false,
//         createdAt: admin.createdAt,
//         lastLogin: admin.lastLogin,
//       }));

//       res.json({ admins: allAdmins });
//     } catch (error) {
//       console.error("Get admins error:", error);
//       res.status(500).json({ error: "Failed to fetch admins" });
//     }
//   }

//   // Create Admin
//   static async createAdmin(req, res) {
//     try {
//       // Check if user has permission to manage admins
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to create admins" });
//       }

//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { username, email, password, fullName, role, permissions } = req.body;

//       // Check if admin already exists
//       const existingAdmin = await Admin.findOne({
//         $or: [{ email: email.toLowerCase() }, { username }],
//       });

//       if (existingAdmin) {
//         return res
//           .status(400)
//           .json({ error: "Admin with this email or username already exists" });
//       }

//       // Get the authenticated admin's ObjectId
//       const authenticatedAdmin = await Admin.findById(req.admin.id);
//       if (!authenticatedAdmin) {
//         return res.status(404).json({ error: "Authenticated admin not found" });
//       }

//       // Create new admin
//       const newAdmin = new Admin({
//         username,
//         email: email.toLowerCase(),
//         password, // Will be hashed by pre-save middleware
//         fullName,
//         role,
//         permissions: permissions || AdminController.getDefaultPermissions(role),
//         isActive: true,
//         createdBy: authenticatedAdmin._id,
//         lastLogin: null,
//         createdAt: new Date(),
//       });

//       await newAdmin.save();

//       // Return admin without password
//       const adminResponse = {
//         id: newAdmin._id,
//         username: newAdmin.username,
//         email: newAdmin.email,
//         fullName: newAdmin.fullName,
//         role: newAdmin.role,
//         permissions: newAdmin.permissions,
//         isActive: newAdmin.isActive,
//         createdAt: newAdmin.createdAt,
//       };

//       res.status(201).json({
//         message: "Admin created successfully",
//         admin: adminResponse,
//       });
//     } catch (error) {
//       console.error("Create admin error:", error);
//       res.status(500).json({ error: "Failed to create admin" });
//     }
//   }

//   // Update Admin
//   static async updateAdmin(req, res) {
//     try {
//       const { adminId } = req.params;

//       // Get super admin to prevent updates by non-super admins
//       const superAdmin = await AdminController.getSuperAdmin();

//       // Prevent update of super admin by other admins (but allow self-update)
//       if (adminId === superAdmin._id.toString() && req.admin.id !== superAdmin._id.toString()) {
//         return res
//           .status(403)
//           .json({ error: "Cannot update super admin account" });
//       }

//       // Prevent updating own role/permissions unless you're super admin
//       if (adminId === req.admin.id &&
//           (req.body.role || req.body.permissions) &&
//           req.admin.role !== 'Super Admin') {
//         return res
//           .status(403)
//           .json({ error: "You cannot modify your own role or permissions" });
//       }

//       // Check permissions
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to update admins" });
//       }

//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }

//       const { username, email, fullName, role, isActive } = req.body;

//       const admin = await Admin.findById(adminId);
//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       // Apply updates
//       if (username) admin.username = username;
//       if (email) admin.email = email.toLowerCase();
//       if (fullName) admin.fullName = fullName;
//       if (role) admin.role = role;
//       if (typeof isActive === "boolean") admin.isActive = isActive;

//       await admin.save();

//       res.json({
//         message: "Admin updated successfully",
//         admin: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           isActive: admin.isActive,
//         },
//       });
//     } catch (error) {
//       console.error("Update admin error:", error);
//       res.status(500).json({ error: "Failed to update admin" });
//     }
//   }

//   // Delete Admin
//   static async deleteAdmin(req, res) {
//     try {
//       const { adminId } = req.params;

//       // Get super admin to prevent deletion
//       const superAdmin = await AdminController.getSuperAdmin();

//       // Check if user has permission to manage admins
//       if (!req.admin.permissions.manageAdmins) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete admins" });
//       }

//       // Prevent deletion of super admin
//       if (adminId === superAdmin._id.toString()) {
//         return res.status(403).json({ error: "Cannot delete super admin" });
//       }

//       // Prevent self-deletion
//       if (adminId === req.admin.id) {
//         return res
//           .status(403)
//           .json({ error: "Cannot delete your own account" });
//       }

//       const deletedAdmin = await Admin.findByIdAndDelete(adminId);

//       if (!deletedAdmin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       res.json({ message: "Admin deleted successfully" });
//     } catch (error) {
//       console.error("Delete admin error:", error);
//       res.status(500).json({ error: "Failed to delete admin" });
//     }
//   }

//   // Get Users (for user management)
//   static async getUsers(req, res) {
//     try {
//       // Check permissions
//       if (!req.admin.permissions.manageUsers) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to view users" });
//       }

//       const page = parseInt(req.query.page) || 1;
//       const limit = parseInt(req.query.limit) || 10;
//       const search = req.query.search || "";

//       const query = {
//         isActive: true, // Only show active users
//         ...(search && {
//           $or: [
//             { fullName: { $regex: search, $options: "i" } },
//             { email: { $regex: search, $options: "i" } },
//           ],
//         }),
//       };

//       const users = await User.find(query)
//         .select("-password")
//         .sort({ createdAt: -1 })
//         .limit(limit * 1)
//         .skip((page - 1) * limit);

//       const totalUsers = await User.countDocuments(query);

//       res.json({
//         users,
//         totalPages: Math.ceil(totalUsers / limit),
//         currentPage: page,
//         totalUsers,
//       });
//     } catch (error) {
//       console.error("Get users error:", error);
//       res.status(500).json({ error: "Failed to fetch users" });
//     }
//   }

//   // Delete/Deactivate User
//   static async deleteUser(req, res) {
//     try {
//       const { userId } = req.params;

//       // Check permissions
//       if (!req.admin.permissions.manageUsers) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete users" });
//       }

//       const user = await User.findByIdAndUpdate(
//         userId,
//         {
//           isActive: false,
//           deactivatedAt: new Date(),
//           deactivatedBy: req.admin.id,
//         },
//         { new: true }
//       );

//       if (!user) {
//         return res.status(404).json({ error: "User not found" });
//       }

//       res.json({ message: "User deactivated successfully" });
//     } catch (error) {
//       console.error("Delete user error:", error);
//       res.status(500).json({ error: "Failed to deactivate user" });
//     }
//   }

//   // Get Events (for event management)
//   static async getEvents(req, res) {
//     try {
//       // Check permissions - allow view for most roles, edit only for event managers
//       const canView =
//         req.admin.permissions.manageEvents ||
//         req.admin.permissions.dashboardAccess;

//       if (!canView) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to view events" });
//       }

//       const page = parseInt(req.query.page) || 1;
//       const limit = parseInt(req.query.limit) || 10;
//       const status = req.query.status || "";
//       const search = req.query.search || "";

//       let query = {};

//       if (status && status !== "all") {
//         query.status = status;
//       }

//       if (search) {
//         query.$or = [
//           { title: { $regex: search, $options: "i" } },
//           { category: { $regex: search, $options: "i" } },
//         ];
//       }

//       const events = await Event.find(query)
//         .populate("organizer", "fullName email")
//         .sort({ createdAt: -1 })
//         .limit(limit * 1)
//         .skip((page - 1) * limit);

//       const totalEvents = await Event.countDocuments(query);

//       res.json({
//         events,
//         totalPages: Math.ceil(totalEvents / limit),
//         currentPage: page,
//         totalEvents,
//         canEdit: req.admin.permissions.manageEvents,
//       });
//     } catch (error) {
//       console.error("Get events error:", error);
//       res.status(500).json({ error: "Failed to fetch events" });
//     }
//   }

//   // Update Event Status
//   static async updateEventStatus(req, res) {
//     try {
//       const { eventId } = req.params;
//       const { status } = req.body;

//       // Check permissions
//       if (!req.admin.permissions.manageEvents) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to edit events" });
//       }

//       const event = await Event.findByIdAndUpdate(
//         eventId,
//         {
//           status,
//           updatedBy: req.admin.id,
//           updatedAt: new Date(),
//         },
//         { new: true }
//       );

//       if (!event) {
//         return res.status(404).json({ error: "Event not found" });
//       }

//       res.json({ message: "Event status updated successfully", event });
//     } catch (error) {
//       console.error("Update event status error:", error);
//       res.status(500).json({ error: "Failed to update event status" });
//     }
//   }

//   // Delete Event
//   static async deleteEvent(req, res) {
//     try {
//       const { eventId } = req.params;

//       // Check permissions
//       if (!req.admin.permissions.manageEvents) {
//         return res
//           .status(403)
//           .json({ error: "Insufficient permissions to delete events" });
//       }

//       const event = await Event.findByIdAndDelete(eventId);

//       if (!event) {
//         return res.status(404).json({ error: "Event not found" });
//       }

//       res.json({ message: "Event deleted successfully" });
//     } catch (error) {
//       console.error("Delete event error:", error);
//       res.status(500).json({ error: "Failed to delete event" });
//     }
//   }

//   // Get Admin Profile
//   static async getProfile(req, res) {
//     try {
//       const admin = await Admin.findById(req.admin.id).select("-password");

//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       res.json({
//         profile: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//           permissions: admin.permissions,
//           isActive: admin.isActive,
//           isHardcoded: false,
//           createdAt: admin.createdAt,
//           lastLogin: admin.lastLogin,
//         }
//       });
//     } catch (error) {
//       console.error("Get profile error:", error);
//       res.status(500).json({ error: "Failed to fetch profile" });
//     }
//   }

//   // Update Admin Profile - Now works for all admins including super admin
//   static async updateProfile(req, res) {
//     try {
//       const { fullName, email, currentPassword, newPassword } = req.body;

//       const admin = await Admin.findById(req.admin.id).select("+password");

//       if (!admin) {
//         return res.status(404).json({ error: "Admin not found" });
//       }

//       // Verify current password if updating password
//       if (newPassword) {
//         if (!currentPassword) {
//           return res.status(400).json({ error: "Current password required" });
//         }

//         const isCurrentPasswordValid = await bcrypt.compare(
//           currentPassword,
//           admin.password
//         );
//         if (!isCurrentPasswordValid) {
//           return res
//             .status(400)
//             .json({ error: "Current password is incorrect" });
//         }

//         admin.password = newPassword; // Will be hashed by pre-save middleware
//         console.log("🔐 Password updated for admin:", admin.username);
//       }

//       // Update other fields
//       if (fullName) admin.fullName = fullName;
//       if (email) admin.email = email.toLowerCase();

//       await admin.save();

//       res.json({
//         message: "Profile updated successfully",
//         admin: {
//           id: admin._id,
//           username: admin.username,
//           email: admin.email,
//           fullName: admin.fullName,
//           role: admin.role,
//         },
//       });
//     } catch (error) {
//       console.error("Update profile error:", error);
//       res.status(500).json({ error: "Failed to update profile" });
//     }
//   }

//   // Helper method to get default permissions based on role
//   static getDefaultPermissions(role) {
//     const basePermissions = { dashboardAccess: true };

//     switch (role) {
//       case "Super Admin":
//         return {
//           ...basePermissions,
//           manageUsers: true,
//           manageEvents: true,
//           manageAdmins: true,
//           supportManagement: true,
//           contactManagement: true,
//         };
//       case "User Manager":
//         return { ...basePermissions, manageUsers: true };
//       case "Event Manager":
//         return { ...basePermissions, manageEvents: true };
//       case "Support Manager":
//         return { ...basePermissions, supportManagement: true };
//       case "Contact Manager":
//         return { ...basePermissions, contactManagement: true };
//       default:
//         return basePermissions;
//     }
//   }

//   // Logout
//   static async logout(req, res) {
//     try {
//       // In a more sophisticated setup, you might want to blacklist the token
//       res.json({ message: "Logged out successfully" });
//     } catch (error) {
//       console.error("Logout error:", error);
//       res.status(500).json({ error: "Server error" });
//     }
//   }
// }

// module.exports = AdminController;

// controllers/adminController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const Admin = require("../models/Admin");
const User = require("../models/User");
const Event = require("../models/Event");
const { validationResult } = require("express-validator");


class AdminController {
  // Get Super Admin from database (no more hardcoded)
  static async getSuperAdmin() {
    try {
      const superAdmin = await Admin.findOne({
        role: "Super Admin",
        isActive: true,
      }).sort({ createdAt: 1 }); // Get the first created super admin

      if (!superAdmin) {
        throw new Error(
          "Super admin not found in database. Please run the setup script."
        );
      }

      return superAdmin;
    } catch (error) {
      console.error("Error getting super admin:", error);
      throw error;
    }
  }

  // Gateway Login (from user login with special credentials)
  static async gatewayLogin(req, res) {
    try {
      const { email, password } = req.body;

      // Get gateway credentials from ENV
      const gatewayEmail = process.env.GATEWAY_EMAIL || "admin@admin.com";
      const gatewayPassword = process.env.GATEWAY_PASSWORD || "Admin!123";

      if (email === gatewayEmail && password === gatewayPassword) {
        return res.json({
          success: true,
          redirectTo: "/admin-login",
          message: "Gateway access granted",
        });
      }

      return res.status(401).json({
        error: "Invalid gateway credentials",
      });
    } catch (error) {
      console.error("Gateway login error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }

  // Admin Login - Database only (no hardcoded super admin)
  static async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      console.log("🔍 Admin login attempt:", email);

      // Find admin in database (including super admin)
      const admin = await Admin.findOne({
        email: email.toLowerCase().trim(),
        isActive: true,
      }).select("+password");

      if (!admin) {
        console.log("❌ Admin not found or inactive:", email);
        return res.status(401).json({
          error: "Invalid credentials or account disabled",
        });
      }

      console.log("👤 Admin found:", admin.username, admin.role);
      console.log("🔐 Password Debug:", {
        inputPassword: password,
        storedHash: admin.password,
        envPassword: process.env.SUPER_ADMIN_PASSWORD,
        comparison: await bcrypt.compare(password, admin.password),
      });

      // Verify password
      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        console.log("❌ Invalid password for:", email);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      console.log("✅ Password verified for:", admin.username);

      // Update last login
      admin.lastLogin = new Date();
      await admin.save();

      // Generate JWT token
      const token = jwt.sign(
        {
          id: admin._id,
          email: admin.email,
          role: admin.role,
          permissions: admin.permissions,
        },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
      );

      console.log("🎯 Admin login successful:", admin.username);

      res.json({
        token,
        user: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          fullName: admin.fullName,
          role: admin.role,
          permissions: admin.permissions,
          lastLogin: admin.lastLogin,
          isHardcoded: false, // All admins are now from database
        },
        redirectTo: "/admin/dashboard",
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }

  // Email transporter setup
  // static getEmailTransporter() {
  //   return nodemailer.createTransport({
  //     host: process.env.SMTP_HOST,
  //     port: process.env.SMTP_PORT,
  //     secure: false,
  //     auth: {
  //       user: process.env.SMTP_USER,
  //       pass: process.env.SMTP_PASS,
  //     },
  //   });
  // }

  static getEmailTransporter() {
    if (
      !process.env.SMTP_HOST ||
      !process.env.SMTP_PORT ||
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS
    ) {
      throw new Error("SMTP configuration is incomplete");
    }

    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === "production",
      },
    });
  }

  // Send Email to User
  static async sendEmailToUser(req, res) {
    try {
      const { userId } = req.params;
      const { subject, message, isHTML = false } = req.body;

      // Check permissions
      if (
        !req.admin.permissions.manageUsers &&
        req.admin.role !== "Super Admin"
      ) {
        return res.status(403).json({
          error: "Insufficient permissions to send emails to users",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Find the user
      const user = await User.findById(userId);
      if (!user || !user.isActive) {
        return res.status(404).json({ error: "User not found or inactive" });
      }

      // Get admin details
      const admin = await Admin.findById(req.admin.id);
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }

      // Setup email transporter
      const transporter = AdminController.getEmailTransporter();

      // Verify connection configuration
      try {
        await transporter.verify();
        console.log("✅ SMTP Server is ready to take our messages");
      } catch (error) {
        console.error("❌ SMTP Connection error:", error);
        return res.status(500).json({
          error: "Email server configuration error",
          details:
            process.env.NODE_ENV === "development" ? error.message : undefined,
        });
      }

      // Email template
      const emailTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${subject}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .footer { margin-top: 20px; padding: 15px; background: #e9ecef; text-align: center; font-size: 12px; color: #666; border-radius: 4px; }
            .signature { margin-top: 20px; padding-top: 15px; border-top: 1px solid #ddd; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Message from Admin Team</h1>
          </div>
          <div class="content">
            <p>Dear ${user.fullname || user.email},</p>
            ${isHTML ? message : `<p>${message.replace(/\n/g, "</p><p>")}</p>`}
            <div class="signature">
              <p><strong>Best regards,</strong></p>
              <p>${admin.fullName}<br>
              ${admin.role}<br>
              ${admin.email}</p>
            </div>
          </div>
          <div class="footer">
            <p>This email was sent from the admin panel. Please do not reply to this email.</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </body>
        </html>
      `;

      // Send email
      const mailOptions = {
        from: `"${admin.fullName}" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: subject,
        html: emailTemplate,
        replyTo: admin.email,
      };

      // Send email with retry logic
      const sendWithRetry = async (attempt = 1) => {
        try {
          await transporter.sendMail(mailOptions);
          return true;
        } catch (error) {
          if (attempt >= 3) throw error;
          console.log(`📧 Retrying email send (attempt ${attempt})...`);
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          return sendWithRetry(attempt + 1);
        }
      };

      await sendWithRetry();

      // Log the email action
      console.log(
        `📧 Email sent by ${admin.email} to ${user.email} - Subject: ${subject}`
      );

      res.json({
        message: "Email sent successfully",
        recipient: {
          name: user.fullName,
          email: user.email,
        },
        sentBy: {
          name: admin.fullName,
          email: admin.email,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error("Send email error:", error);
      res.status(500).json({
        error: "Failed to send email",
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  // Get Dashboard Stats
  static async getDashboardStats(req, res) {
    try {
      const [totalUsers, totalEvents, publishedEvents, draftEvents] =
        await Promise.all([
          User.countDocuments({ isActive: true }),
          Event.countDocuments(),
          Event.countDocuments({ status: "published" }),
          Event.countDocuments({ status: { $in: ["draft", "pending"] } }),
        ]);

      // Get recent stats (last 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const [recentUsers, recentEvents] = await Promise.all([
        User.countDocuments({
          createdAt: { $gte: sevenDaysAgo },
          isActive: true,
        }),
        Event.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      ]);

      res.json({
        totalUsers,
        totalEvents,
        publishedEvents,
        draftEvents,
        recentUsers,
        recentEvents,
      });
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ error: "Failed to fetch dashboard statistics" });
    }
  }

  // Get All Admins - Database only
  static async getAdmins(req, res) {
    try {
      const dbAdmins = await Admin.find({ isActive: true })
        .select("-password")
        .sort({ createdAt: -1 });

      const allAdmins = dbAdmins.map((admin) => ({
        id: admin._id,
        username: admin.username,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        permissions: admin.permissions,
        isActive: admin.isActive,
        isHardcoded: false,
        createdAt: admin.createdAt,
        lastLogin: admin.lastLogin,
      }));

      res.json({ admins: allAdmins });
    } catch (error) {
      console.error("Get admins error:", error);
      res.status(500).json({ error: "Failed to fetch admins" });
    }
  }

  static async createAdmin(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { username, email, password, fullName, role } = req.body;

      // Check for existing admin
      const existingAdmin = await Admin.findOne({
        $or: [{ email: email.toLowerCase() }, { username }],
      });

      if (existingAdmin) {
        return res.status(400).json({
          error: "Admin with this email/username already exists",
        });
      }

      // Create new admin
      const newAdmin = new Admin({
        username,
        email: email.toLowerCase(),
        password, // Will be hashed by pre-save hook
        fullName,
        role,
        permissions: AdminController.getDefaultPermissions(role),
        isActive: true,
        createdBy: req.admin.id,
      });

      await newAdmin.save();

      // Return response without password
      const adminResponse = newAdmin.toObject();
      delete adminResponse.password;

      res.status(201).json({
        message: "Admin created successfully",
        admin: adminResponse,
      });
    } catch (error) {
      console.error("Create admin error:", error);
      res.status(500).json({
        error: "Failed to create admin",
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  // Update Admin
  static async updateAdmin(req, res) {
    try {
      const { adminId } = req.params;

      // Get super admin to prevent updates by non-super admins
      const superAdmin = await AdminController.getSuperAdmin();

      // Prevent update of super admin by other admins (but allow self-update)
      if (
        adminId === superAdmin._id.toString() &&
        req.admin.id !== superAdmin._id.toString()
      ) {
        return res
          .status(403)
          .json({ error: "Cannot update super admin account" });
      }

      // Prevent updating own role/permissions unless you're super admin
      if (
        adminId === req.admin.id &&
        (req.body.role || req.body.permissions) &&
        req.admin.role !== "Super Admin"
      ) {
        return res
          .status(403)
          .json({ error: "You cannot modify your own role or permissions" });
      }

      // Check permissions
      if (!req.admin.permissions.manageAdmins) {
        return res
          .status(403)
          .json({ error: "Insufficient permissions to update admins" });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { username, email, fullName, role, isActive } = req.body;

      const admin = await Admin.findById(adminId);
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }

      // Apply updates
      if (username) admin.username = username;
      if (email) admin.email = email.toLowerCase();
      if (fullName) admin.fullName = fullName;
      if (role) admin.role = role;
      if (typeof isActive === "boolean") admin.isActive = isActive;

      await admin.save();

      res.json({
        message: "Admin updated successfully",
        admin: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          fullName: admin.fullName,
          role: admin.role,
          isActive: admin.isActive,
        },
      });
    } catch (error) {
      console.error("Update admin error:", error);
      res.status(500).json({ error: "Failed to update admin" });
    }
  }

  // Delete Admin
  // static async deleteAdmin(req, res) {
  //   try {
  //     const { adminId } = req.params;

  //     // Get super admin to prevent deletion
  //     const superAdmin = await AdminController.getSuperAdmin();

  //     // Check if user has permission to manage admins
  //     if (!req.admin.permissions.manageAdmins) {
  //       return res
  //         .status(403)
  //         .json({ error: "Insufficient permissions to delete admins" });
  //     }

  //     // Prevent deletion of super admin
  //     if (adminId === superAdmin._id.toString()) {
  //       return res.status(403).json({ error: "Cannot delete super admin" });
  //     }

  //     // Prevent self-deletion
  //     if (adminId === req.admin.id) {
  //       return res
  //         .status(403)
  //         .json({ error: "Cannot delete your own account" });
  //     }

  //     const deletedAdmin = await Admin.findByIdAndDelete(adminId);

  //     if (!deletedAdmin) {
  //       return res.status(404).json({ error: "Admin not found" });
  //     }

  //     res.json({ message: "Admin deleted successfully" });
  //   } catch (error) {
  //     console.error("Delete admin error:", error);
  //     res.status(500).json({ error: "Failed to delete admin" });
  //   }
  // }

  static async deleteAdmin(req, res) {
    try {
      const { adminId } = req.params;

      // 1. Get the admin being deleted
      const adminToDelete = await Admin.findById(adminId);
      if (!adminToDelete) {
        return res.status(404).json({ error: "Admin not found" });
      }

      // 2. Prevent deletion of super_admin_001
      if (adminToDelete.username === "Super_Admin_001") {
        return res.status(403).json({
          error: "Cannot delete the primary super admin",
        });
      }

      // 3. Only allow super admins to delete others
      if (req.admin.role !== "Super Admin") {
        return res.status(403).json({
          error: "Only Super Admins can delete admins",
        });
      }

      // 4. Proceed with deletion
      await Admin.findByIdAndDelete(adminId);
      res.json({ message: "Admin deleted successfully" });
    } catch (error) {
      console.error("Delete admin error:", error);
      res.status(500).json({ error: "Failed to delete admin" });
    }
  }

  // Get Users (for user management)
  static async getUsers(req, res) {
    try {
      // Check permissions
      if (!req.admin.permissions.manageUsers) {
        return res
          .status(403)
          .json({ error: "Insufficient permissions to view users" });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || "";

      const query = {
        isActive: true, // Only show active users
        ...(search && {
          $or: [
            { fullName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        }),
      };

      const users = await User.find(query)
        .select("-password")
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const totalUsers = await User.countDocuments(query);

      res.json({
        users,
        totalPages: Math.ceil(totalUsers / limit),
        currentPage: page,
        totalUsers,
      });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  }

  // Delete/Deactivate User
  static async deleteUser(req, res) {
    try {
      const { userId } = req.params;

      // Check permissions
      if (!req.admin.permissions.manageUsers) {
        return res
          .status(403)
          .json({ error: "Insufficient permissions to delete users" });
      }

      const user = await User.findByIdAndUpdate(
        userId,
        {
          isActive: false,
          deactivatedAt: new Date(),
          deactivatedBy: req.admin.id,
        },
        { new: true }
      );

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "User deactivated successfully" });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({ error: "Failed to deactivate user" });
    }
  }

  // Get Events (for event management)
  static async getEvents(req, res) {
    try {
      // Check permissions - allow view for most roles, edit only for event managers
      const canView =
        req.admin.permissions.manageEvents ||
        req.admin.permissions.dashboardAccess;

      if (!canView) {
        return res
          .status(403)
          .json({ error: "Insufficient permissions to view events" });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status || "";
      const search = req.query.search || "";

      let query = {};

      if (status && status !== "all") {
        query.status = status;
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } },
        ];
      }

      const events = await Event.find(query)
        .populate("organizer", "fullName email")
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const totalEvents = await Event.countDocuments(query);

      res.json({
        events,
        totalPages: Math.ceil(totalEvents / limit),
        currentPage: page,
        totalEvents,
        canEdit: req.admin.permissions.manageEvents,
      });
    } catch (error) {
      console.error("Get events error:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  }

  // Update Event Status
  static async updateEventStatus(req, res) {
    try {
      const { eventId } = req.params;
      const { status } = req.body;

      // Check permissions
      if (!req.admin.permissions.manageEvents) {
        return res
          .status(403)
          .json({ error: "Insufficient permissions to edit events" });
      }

      const event = await Event.findByIdAndUpdate(
        eventId,
        {
          status,
          updatedBy: req.admin.id,
          updatedAt: new Date(),
        },
        { new: true }
      );

      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      res.json({ message: "Event status updated successfully", event });
    } catch (error) {
      console.error("Update event status error:", error);
      res.status(500).json({ error: "Failed to update event status" });
    }
  }

  // Delete Event
  static async deleteEvent(req, res) {
    try {
      const { eventId } = req.params;

      // Check permissions
      if (!req.admin.permissions.manageEvents) {
        return res
          .status(403)
          .json({ error: "Insufficient permissions to delete events" });
      }

      const event = await Event.findByIdAndDelete(eventId);

      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      res.json({ message: "Event deleted successfully" });
    } catch (error) {
      console.error("Delete event error:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  }

  // Get Admin Profile
  static async getProfile(req, res) {
    try {
      const admin = await Admin.findById(req.admin.id).select("-password");

      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }

      res.json({
        profile: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          fullName: admin.fullName,
          role: admin.role,
          permissions: admin.permissions,
          isActive: admin.isActive,
          isHardcoded: false,
          createdAt: admin.createdAt,
          lastLogin: admin.lastLogin,
        },
      });
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  }

  // Update Admin Profile
  static async updateProfile(req, res) {
    try {
      const { fullName, email, currentPassword, newPassword } = req.body;

      const admin = await Admin.findById(req.admin.id).select("+password");

      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }

      // Verify current password if updating password
      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ error: "Current password required" });
        }

        const isCurrentPasswordValid = await bcrypt.compare(
          currentPassword,
          admin.password
        );
        if (!isCurrentPasswordValid) {
          return res
            .status(400)
            .json({ error: "Current password is incorrect" });
        }

        admin.password = newPassword; // Will be hashed by pre-save middleware
        console.log("🔐 Password updated for admin:", admin.username);
      }

      // Update other fields
      if (fullName) admin.fullName = fullName;
      if (email) admin.email = email.toLowerCase();

      await admin.save();

      res.json({
        message: "Profile updated successfully",
        admin: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          fullName: admin.fullName,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  }

  // Helper method to get default permissions based on role
  static getDefaultPermissions(role) {
    const basePermissions = { dashboardAccess: true };

    switch (role) {
      case "Super Admin":
        return {
          ...basePermissions,
          manageUsers: true,
          manageEvents: true,
          manageAdmins: true,
          supportManagement: true,
          contactManagement: true,
        };
      case "User Manager":
        return { ...basePermissions, manageUsers: true };
      case "Event Manager":
        return { ...basePermissions, manageEvents: true };
      case "Support Manager":
        return { ...basePermissions, supportManagement: true };
      case "Contact Manager":
        return { ...basePermissions, contactManagement: true };
      default:
        return basePermissions;
    }
  }

  // Logout
  static async logout(req, res) {
    try {
      // In a more sophisticated setup, you might want to blacklist the token
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
}

module.exports = AdminController;
