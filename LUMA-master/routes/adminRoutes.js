// const express = require('express');
// const router = express.Router();
// const AdminController = require('../controllers/adminController');
// const { adminAuth, requirePermission, requireSuperAdmin, auditLog } = require('../middleware/adminMiddleware');
// const adminValidation = require("../utils/validation");

// // Public routes (no authentication required)
// router.post('/gateway', adminValidation.gateway, AdminController.gatewayLogin);
// router.post('/login', adminValidation.login, AdminController.login);

// // Protected routes (require admin authentication)
// router.use(adminAuth); // Apply authentication middleware to all routes below

// // Dashboard routes
// router.get('/dashboard/stats', AdminController.getDashboardStats);

// // Admin management routes (Super Admin only)
// router.get('/admins', 
//   requirePermission('manageAdmins'), 
//   auditLog('VIEW_ADMINS'),
//   AdminController.getAdmins
// );

// router.post('/admins', 
//   requirePermission('manageAdmins'),
//   adminValidation.createAdmin,
//   auditLog('CREATE_ADMIN'),
//   AdminController.createAdmin
// );

// router.put('/admins/:adminId', 
//   requirePermission('manageAdmins'),
//   adminValidation.updateAdmin,
//   auditLog('UPDATE_ADMIN'),
//   AdminController.updateAdmin
// );

// router.delete('/admins/:adminId', 
//   requirePermission('manageAdmins'),
//   adminValidation.deleteAdmin,
//   auditLog('DELETE_ADMIN'),
//   AdminController.deleteAdmin
// );

// // User management routes
// router.get('/users', 
//   requirePermission('manageUsers'),
//   adminValidation.getUsers,
//   auditLog('VIEW_USERS'),
//   AdminController.getUsers
// );

// router.delete('/users/:userId', 
//   requirePermission('manageUsers'),
//   adminValidation.deleteUser,
//   auditLog('DELETE_USER'),
//   AdminController.deleteUser
// );

// // Event management routes
// router.get('/events', 
//   adminValidation.getEvents,
//   auditLog('VIEW_EVENTS'),
//   AdminController.getEvents
// );

// router.put('/events/:eventId/status', 
//   requirePermission('manageEvents'),
//   adminValidation.updateEventStatus,
//   auditLog('UPDATE_EVENT_STATUS'),
//   AdminController.updateEventStatus
// );

// router.delete('/events/:eventId', 
//   requirePermission('manageEvents'),
//   adminValidation.deleteEvent,
//   auditLog('DELETE_EVENT'),
//   AdminController.deleteEvent
// );

// // Profile management routes
// router.get('/profile', AdminController.getProfile);
// router.put('/profile', 
//   adminValidation.updateProfile,
//   auditLog('UPDATE_PROFILE'),
//   AdminController.updateProfile
// );

// // Logout route
// router.post('/logout', AdminController.logout);

// module.exports = router;




// // routes/adminRoutes.js - Corrected version
// const express = require('express');
// const router = express.Router();
// const AdminController = require('../controllers/adminController');
// const { adminAuth, requirePermission, requireSuperAdmin, auditLog } = require('../middleware/adminMiddleware');
// const adminValidation = require("../utils/validation");

// // Add debugging middleware
// router.use((req, res, next) => {
//   console.log(`🔍 Admin Route: ${req.method} ${req.path}`);
//   console.log('Headers:', req.headers);
//   console.log('Body:', req.body);
//   next();
// });

// // Public routes (no authentication required)
// router.post('/gateway', adminValidation.gateway, AdminController.gatewayLogin);
// router.post('/login', adminValidation.login, AdminController.login);

// // Apply authentication middleware to all routes below
// router.use((req, res, next) => {
//   console.log('🔐 Applying admin authentication...');
//   next();
// });

// router.use(adminAuth);

// // Add middleware to log authenticated admin
// router.use((req, res, next) => {
//   console.log('✅ Authenticated admin:', req.admin);
//   next();
// });

// // Dashboard routes
// router.get('/dashboard/stats', (req, res, next) => {
//   console.log('📊 Getting dashboard stats...');
//   next();
// }, AdminController.getDashboardStats);

// // Admin management routes
// router.get('/admins', 
//   (req, res, next) => {
//     console.log('👥 Getting admins list...');
//     console.log('Admin permissions:', req.admin?.permissions);
//     next();
//   },
//   requirePermission('manageAdmins'), 
//   auditLog('VIEW_ADMINS'),
//   AdminController.getAdmins
// );

// router.post('/admins', 
//   (req, res, next) => {
//     console.log('➕ Creating new admin...');
//     console.log('Request data:', req.body);
//     next();
//   },
//   requirePermission('manageAdmins'),
//   adminValidation.createAdmin,
//   auditLog('CREATE_ADMIN'),
//   AdminController.createAdmin
// );

// router.put('/admins/:adminId', 
//   (req, res, next) => {
//     console.log('✏️ Updating admin:', req.params.adminId);
//     next();
//   },
//   requirePermission('manageAdmins'),
//   adminValidation.updateAdmin,
//   auditLog('UPDATE_ADMIN'),
//   AdminController.updateAdmin
// );

// router.delete('/admins/:adminId', 
//   (req, res, next) => {
//     console.log('🗑️ Deleting admin:', req.params.adminId);
//     next();
//   },
//   requirePermission('manageAdmins'),
//   adminValidation.deleteAdmin,
//   auditLog('DELETE_ADMIN'),
//   AdminController.deleteAdmin
// );

// // User management routes
// router.get('/users', 
//   (req, res, next) => {
//     console.log('👤 Getting users list...');
//     next();
//   },
//   requirePermission('manageUsers'),
//   adminValidation.getUsers,
//   auditLog('VIEW_USERS'),
//   AdminController.getUsers
// );

// router.delete('/users/:userId', 
//   (req, res, next) => {
//     console.log('🚫 Deactivating user:', req.params.userId);
//     next();
//   },
//   requirePermission('manageUsers'),
//   adminValidation.deleteUser,
//   auditLog('DELETE_USER'),
//   AdminController.deleteUser
// );

// // Event management routes
// router.get('/events', 
//   (req, res, next) => {
//     console.log('📅 Getting events list...');
//     next();
//   },
//   adminValidation.getEvents,
//   auditLog('VIEW_EVENTS'),
//   AdminController.getEvents
// );

// router.put('/events/:eventId/status', 
//   (req, res, next) => {
//     console.log('🔄 Updating event status:', req.params.eventId);
//     next();
//   },
//   requirePermission('manageEvents'),
//   adminValidation.updateEventStatus,
//   auditLog('UPDATE_EVENT_STATUS'),
//   AdminController.updateEventStatus
// );

// router.delete('/events/:eventId', 
//   (req, res, next) => {
//     console.log('🗑️ Deleting event:', req.params.eventId);
//     next();
//   },
//   requirePermission('manageEvents'),
//   adminValidation.deleteEvent,
//   auditLog('DELETE_EVENT'),
//   AdminController.deleteEvent
// );

// // Profile management routes
// router.get('/profile', (req, res, next) => {
//   console.log('👤 Getting admin profile...');
//   next();
// }, AdminController.getProfile);

// router.put('/profile', 
//   (req, res, next) => {
//     console.log('✏️ Updating admin profile...');
//     next();
//   },
//   adminValidation.updateProfile,
//   auditLog('UPDATE_PROFILE'),
//   AdminController.updateProfile
// );

// // Logout route
// router.post('/logout', (req, res, next) => {
//   console.log('🚪 Admin logout...');
//   next();
// }, AdminController.logout);

// // Error handling middleware
// router.use((error, req, res, next) => {
//   console.error('❌ Admin route error:', error);
//   res.status(500).json({ 
//     error: 'Internal server error',
//     details: process.env.NODE_ENV === 'development' ? error.message : undefined
//   });
// });

// module.exports = router;



// // routes/adminRoutes.js
// const express = require('express');
// const router = express.Router();
// const AdminController = require('../controllers/adminController');
// const { adminAuth, requirePermission, auditLog } = require('../middleware/adminMiddleware');
// const adminValidation = require("../utils/validation");

// // Add debugging middleware for development
// if (process.env.NODE_ENV === 'development') {
//   router.use((req, res, next) => {
//     console.log(`🔍 Admin Route: ${req.method} ${req.path}`);
//     console.log('Request Body:', req.body);
//     next();
//   });
// }

// // Public routes (no authentication required)
// router.post('/gateway', adminValidation.gateway, AdminController.gatewayLogin);
// router.post('/login', adminValidation.login, AdminController.login);

// // Apply authentication middleware to all routes below
// router.use(adminAuth);

// // Add middleware to log authenticated admin for development
// if (process.env.NODE_ENV === 'development') {
//   router.use((req, res, next) => {
//     console.log('✅ Authenticated admin:', {
//       id: req.admin?.id,
//       email: req.admin?.email,
//       role: req.admin?.role
//     });
//     next();
//   });
// }

// // Dashboard routes
// router.get('/dashboard/stats', AdminController.getDashboardStats);

// // Admin management routes
// router.get('/admins', 
//   requirePermission('manageAdmins'), 
//   auditLog('VIEW_ADMINS'),
//   AdminController.getAdmins
// );

// router.post('/admins', 
//   requirePermission('manageAdmins'),
//   adminValidation.createAdmin,
//   auditLog('CREATE_ADMIN'),
//   AdminController.createAdmin
// );

// router.put('/admins/:adminId', 
//   requirePermission('manageAdmins'),
//   adminValidation.updateAdmin,
//   auditLog('UPDATE_ADMIN'),
//   AdminController.updateAdmin
// );

// router.delete('/admins/:adminId', 
//   requirePermission('manageAdmins'),
//   adminValidation.deleteAdmin,
//   auditLog('DELETE_ADMIN'),
//   AdminController.deleteAdmin
// );

// // User management routes
// router.get('/users', 
//   requirePermission('manageUsers'),
//   adminValidation.getUsers,
//   auditLog('VIEW_USERS'),
//   AdminController.getUsers
// );

// router.delete('/users/:userId', 
//   requirePermission('manageUsers'),
//   adminValidation.deleteUser,
//   auditLog('DELETE_USER'),
//   AdminController.deleteUser
// );

// // Event management routes
// router.get('/events', 
//   adminValidation.getEvents,
//   auditLog('VIEW_EVENTS'),
//   AdminController.getEvents
// );

// router.put('/events/:eventId/status', 
//   requirePermission('manageEvents'),
//   adminValidation.updateEventStatus,
//   auditLog('UPDATE_EVENT_STATUS'),
//   AdminController.updateEventStatus
// );

// router.delete('/events/:eventId', 
//   requirePermission('manageEvents'),
//   adminValidation.deleteEvent,
//   auditLog('DELETE_EVENT'),
//   AdminController.deleteEvent
// );

// // Profile management routes
// router.get('/profile', AdminController.getProfile);
// router.put('/profile', 
//   adminValidation.updateProfile,
//   auditLog('UPDATE_PROFILE'),
//   AdminController.updateProfile
// );

// // Logout route
// router.post('/logout', AdminController.logout);

// // Error handling middleware
// router.use((error, req, res, next) => {
//   console.error('❌ Admin route error:', error);
//   res.status(500).json({ 
//     error: 'Internal server error',
//     details: process.env.NODE_ENV === 'development' ? error.message : undefined
//   });
// });

// module.exports = router;




const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin')
const bcrypt = require('bcrypt')
const AdminController = require('../controllers/adminController');
const { adminAuth, requirePermission, auditLog } = require('../middleware/adminMiddleware');
const adminValidation = require('../utils/validation');
const rateLimit = require('express-rate-limit');


// Email rate limiting middleware
const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'Too many email sending attempts, please try again later'
});

// Add debugging middleware for development
if (process.env.NODE_ENV === 'development') {
  router.use((req, res, next) => {
    console.log(`🔍 Admin Route: ${req.method} ${req.path}`);
    console.log('Request Body:', req.body);
    next();
  });
}

// TEMPORARY PASSWORD RESET ROUTE - REMOVE AFTER USE
// router.get('/reset-superadmin-password', async (req, res) => {
//   try {
//     // Verify admin exists first
//     const adminExists = await Admin.findOne({ email: 'root@domain.com' });
//     if (!adminExists) {
//       return res.status(404).json({ error: 'Admin not found' });
//     }

//     // Generate new hash
//     const newHash = await bcrypt.hash('Admin001!', 12);
    
//     // Update password
//     const result = await Admin.updateOne(
//       { email: 'root@domain.com' },
//       { $set: { password: newHash } }
//     );

//     res.json({ 
//       success: true,
//       message: 'Password reset to "Admin001!"',
//       modifiedCount: result.modifiedCount,
//       adminId: adminExists._id
//     });
//   } catch (error) {
//     console.error('Password reset error:', error);
//     res.status(500).json({ 
//       error: error.message,
//       stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
//     });
//   }
// });

// Public routes (no authentication required)
router.post('/gateway', adminValidation.gateway, AdminController.gatewayLogin);
router.post('/login', adminValidation.login, AdminController.login);

// Apply authentication middleware to all routes below
router.use(adminAuth);

// Add middleware to log authenticated admin for development
if (process.env.NODE_ENV === 'development') {
  router.use((req, res, next) => {
    console.log('✅ Authenticated admin:', {
      id: req.admin?.id,
      email: req.admin?.email,
      role: req.admin?.role
    });
    next();
  });
}

// Dashboard routes
router.get('/dashboard/stats', AdminController.getDashboardStats);

// Admin management routes
router.get('/admins', 
  requirePermission('manageAdmins'), 
  auditLog('VIEW_ADMINS'),
  AdminController.getAdmins
);

router.post('/admins', 
  requirePermission('manageAdmins'),
  adminValidation.createAdmin,
  auditLog('CREATE_ADMIN'),
  AdminController.createAdmin
);

router.put('/admins/:adminId', 
  requirePermission('manageAdmins'),
  adminValidation.updateAdmin,
  auditLog('UPDATE_ADMIN'),
  AdminController.updateAdmin
);

router.delete('/admins/:adminId', 
  requirePermission('manageAdmins'),
  adminValidation.deleteAdmin,
  auditLog('DELETE_ADMIN'),
  AdminController.deleteAdmin
);

// User management routes
router.get('/users', 
  requirePermission('manageUsers'),
  adminValidation.getUsers,
  auditLog('VIEW_USERS'),
  AdminController.getUsers
);

router.delete('/users/:userId', 
  requirePermission('manageUsers'),
  adminValidation.deleteUser,
  auditLog('DELETE_USER'),
  AdminController.deleteUser
);

// Email functionality for users
router.post(
  "/users/:userId/send-email",
  requirePermission("manageUsers"),
  adminValidation.sendEmail,
  auditLog("SEND_USER_EMAIL"),
  emailLimiter, // Add email limiter middleware
  AdminController.sendEmailToUser
);

// Event management routes
router.get('/events', 
  adminValidation.getEvents,
  auditLog('VIEW_EVENTS'),
  AdminController.getEvents
);

router.put('/events/:eventId/status', 
  requirePermission('manageEvents'),
  adminValidation.updateEventStatus,
  auditLog('UPDATE_EVENT_STATUS'),
  AdminController.updateEventStatus
);

router.delete('/events/:eventId', 
  requirePermission('manageEvents'),
  adminValidation.deleteEvent,
  auditLog('DELETE_EVENT'),
  AdminController.deleteEvent
);

// Profile management routes
router.get('/profile', AdminController.getProfile);
router.put('/profile', 
  adminValidation.updateProfile,
  auditLog('UPDATE_PROFILE'),
  AdminController.updateProfile
);

// Logout route
router.post('/logout', AdminController.logout);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('❌ Admin route error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;