// // validation/adminValidation.js
// const { body, param, query } = require('express-validator');

// const adminValidation = {
//   // Login validation
//   login: [
//     body('email')
//       .isEmail()
//       .normalizeEmail()
//       .withMessage('Please provide a valid email address'),
//     body('password')
//       .notEmpty()
//       .withMessage('Password is required')
//       .isLength({ min: 1 })
//       .withMessage('Password cannot be empty')
//   ],

//   // Create admin validation
//   createAdmin: [
//     body('username')
//       .trim()
//       .notEmpty()
//       .withMessage('Username is required')
//       .isLength({ min: 3, max: 30 })
//       .withMessage('Username must be between 3 and 30 characters')
//       .matches(/^[a-zA-Z0-9_-]+$/)
//       .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
    
//     body('email')
//       .isEmail()
//       .normalizeEmail()
//       .withMessage('Please provide a valid email address'),
    
//     body('password')
//       .isLength({ min: 8 })
//       .withMessage('Password must be at least 8 characters long')
//       .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
//       .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),
    
//     body('fullName')
//       .trim()
//       .notEmpty()
//       .withMessage('Full name is required')
//       .isLength({ min: 2, max: 100 })
//       .withMessage('Full name must be between 2 and 100 characters'),
    
//     body('role')
//       .isIn(['Super Admin', 'Admin', 'User Manager', 'Event Manager', 'Support Manager', 'Contact Manager'])
//       .withMessage('Invalid role specified'),
    
//     body('permissions')
//       .optional()
//       .isObject()
//       .withMessage('Permissions must be an object'),
    
//     body('permissions.dashboardAccess')
//       .optional()
//       .isBoolean()
//       .withMessage('Dashboard access must be a boolean'),
    
//     body('permissions.manageUsers')
//       .optional()
//       .isBoolean()
//       .withMessage('Manage users permission must be a boolean'),
    
//     body('permissions.manageEvents')
//       .optional()
//       .isBoolean()
//       .withMessage('Manage events permission must be a boolean'),
    
//     body('permissions.manageAdmins')
//       .optional()
//       .isBoolean()
//       .withMessage('Manage admins permission must be a boolean'),
    
//     body('permissions.supportManagement')
//       .optional()
//       .isBoolean()
//       .withMessage('Support management permission must be a boolean'),
    
//     body('permissions.contactManagement')
//       .optional()
//       .isBoolean()
//       .withMessage('Contact management permission must be a boolean')
//   ],

//   // Update admin validation
//   updateAdmin: [
//     param('adminId')
//       .isMongoId()
//       .withMessage('Invalid admin ID'),
    
//     body('username')
//       .optional()
//       .trim()
//       .isLength({ min: 3, max: 30 })
//       .withMessage('Username must be between 3 and 30 characters')
//       .matches(/^[a-zA-Z0-9_-]+$/)
//       .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
    
//     body('email')
//       .optional()
//       .isEmail()
//       .normalizeEmail()
//       .withMessage('Please provide a valid email address'),
    
//     body('fullName')
//       .optional()
//       .trim()
//       .isLength({ min: 2, max: 100 })
//       .withMessage('Full name must be between 2 and 100 characters'),
    
//     body('role')
//       .optional()
//       .isIn(['Super Admin', 'Admin', 'User Manager', 'Event Manager', 'Support Manager', 'Contact Manager'])
//       .withMessage('Invalid role specified'),
    
//     body('isActive')
//       .optional()
//       .isBoolean()
//       .withMessage('Active status must be a boolean')
//   ],

//   // Delete admin validation
//   deleteAdmin: [
//     param('adminId')
//       .isMongoId()
//       .withMessage('Invalid admin ID')
//   ],

//   // Update profile validation
//   updateProfile: [
//     body('fullName')
//       .optional()
//       .trim()
//       .isLength({ min: 2, max: 100 })
//       .withMessage('Full name must be between 2 and 100 characters'),
    
//     body('email')
//       .optional()
//       .isEmail()
//       .normalizeEmail()
//       .withMessage('Please provide a valid email address'),
    
//     body('currentPassword')
//       .optional()
//       .notEmpty()
//       .withMessage('Current password is required when updating password'),
    
//     body('newPassword')
//       .optional()
//       .isLength({ min: 8 })
//       .withMessage('New password must be at least 8 characters long')
//       .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
//       .withMessage('New password must contain at least one lowercase letter, one uppercase letter, one number, and one special character')
//   ],

//   // User management validation
//   getUsers: [
//     query('page')
//       .optional()
//       .isInt({ min: 1 })
//       .withMessage('Page must be a positive integer'),
    
//     query('limit')
//       .optional()
//       .isInt({ min: 1, max: 100 })
//       .withMessage('Limit must be between 1 and 100'),
    
//     query('search')
//       .optional()
//       .trim()
//       .isLength({ max: 100 })
//       .withMessage('Search term must not exceed 100 characters')
//   ],

//   // Event management validation
//   getEvents: [
//     query('page')
//       .optional()
//       .isInt({ min: 1 })
//       .withMessage('Page must be a positive integer'),
    
//     query('limit')
//       .optional()
//       .isInt({ min: 1, max: 100 })
//       .withMessage('Limit must be between 1 and 100'),
    
//     query('status')
//       .optional()
//       .isIn(['all', 'published', 'draft', 'pending', 'cancelled'])
//       .withMessage('Invalid status filter'),
    
//     query('search')
//       .optional()
//       .trim()
//       .isLength({ max: 100 })
//       .withMessage('Search term must not exceed 100 characters')
//   ],

//   // Update event status validation
//   updateEventStatus: [
//     param('eventId')
//       .isMongoId()
//       .withMessage('Invalid event ID'),
    
//     body('status')
//       .isIn(['published', 'draft', 'pending', 'cancelled'])
//       .withMessage('Invalid event status')
//   ],

//   // Delete user validation
//   deleteUser: [
//     param('userId')
//       .isMongoId()
//       .withMessage('Invalid user ID')
//   ],

//   // Delete event validation
//   deleteEvent: [
//     param('eventId')
//       .isMongoId()
//       .withMessage('Invalid event ID')
//   ],

//   // Gateway validation
//   gateway: [
//     body('email')
//       .isEmail()
//       .normalizeEmail()
//       .withMessage('Please provide a valid email address'),
//     body('password')
//       .notEmpty()
//       .withMessage('Password is required')
//   ]
// };

// module.exports = adminValidation;


// validation/adminValidation.js
const { body, param, query } = require('express-validator');
const Admin = require("../models/Admin");

const adminValidation = {
  // Login validation
  login: [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email address"),
    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 1 })
      .withMessage("Password cannot be empty"),
  ],

  // Send email validation
  sendEmail: [
    param("userId").isMongoId().withMessage("Invalid user ID"),
    body("subject")
      .trim()
      .notEmpty()
      .withMessage("Email subject is required")
      .isLength({ min: 1, max: 200 })
      .withMessage("Subject must be between 1 and 200 characters"),
    body("message")
      .trim()
      .notEmpty()
      .withMessage("Email message is required")
      .isLength({ min: 1, max: 5000 })
      .withMessage("Message must be between 1 and 5000 characters"),
    body("isHTML")
      .optional()
      .isBoolean()
      .withMessage("isHTML must be a boolean value"),
  ],

  // Create admin validation
  createAdmin: [
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLength({ min: 3, max: 30 })
      .withMessage("Username must be between 3 and 30 characters")
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage(
        "Username can only contain letters, numbers, underscores, and hyphens"
      ),

    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email address"),

    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
      )
      .withMessage(
        "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character"
      ),

    body("fullName")
      .trim()
      .notEmpty()
      .withMessage("Full name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Full name must be between 2 and 100 characters"),

    body("role")
      .isIn([
        "Super Admin",
        "Admin",
        "User Manager",
        "Event Manager",
        "Support Manager",
        "Contact Manager",
      ])
      .withMessage("Invalid role specified"),

    body("permissions")
      .optional()
      .isObject()
      .withMessage("Permissions must be an object"),

    body("permissions.dashboardAccess")
      .optional()
      .isBoolean()
      .withMessage("Dashboard access must be a boolean"),

    body("permissions.manageUsers")
      .optional()
      .isBoolean()
      .withMessage("Manage users permission must be a boolean"),

    body("permissions.manageEvents")
      .optional()
      .isBoolean()
      .withMessage("Manage events permission must be a boolean"),

    body("permissions.manageAdmins")
      .optional()
      .isBoolean()
      .withMessage("Manage admins permission must be a boolean"),

    body("permissions.supportManagement")
      .optional()
      .isBoolean()
      .withMessage("Support management permission must be a boolean"),

    body("permissions.contactManagement")
      .optional()
      .isBoolean()
      .withMessage("Contact management permission must be a boolean"),
  ],

  // Update admin validation
  updateAdmin: [
    param("adminId").isMongoId().withMessage("Invalid admin ID"),

    body("username")
      .optional()
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage("Username must be between 3 and 30 characters")
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage(
        "Username can only contain letters, numbers, underscores, and hyphens"
      ),

    body("email")
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email address"),

    body("fullName")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Full name must be between 2 and 100 characters"),

    body("role")
      .optional()
      .isIn([
        "Super Admin",
        "Admin",
        "User Manager",
        "Event Manager",
        "Support Manager",
        "Contact Manager",
      ])
      .withMessage("Invalid role specified"),

    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("Active status must be a boolean"),
  ],

  // Delete admin validation
  // deleteAdmin: [
  //   param('adminId')
  //     .isMongoId()
  //     .withMessage('Invalid admin ID')
  // ],
  deleteAdmin: [
    param("adminId")
      .isMongoId()
      .withMessage("Invalid admin ID")
      .custom(async (value, { req }) => {
        const admin = await Admin.findById(value);
        if (admin?.username === "Super_Admin_001") {
          throw new Error("Cannot delete primary super admin");
        }
        return true;
      }),
  ],

  // Update profile validation
  updateProfile: [
    body("fullName")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Full name must be between 2 and 100 characters"),

    body("email")
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email address"),

    body("currentPassword")
      .optional()
      .notEmpty()
      .withMessage("Current password is required when updating password"),

    body("newPassword")
      .optional()
      .isLength({ min: 8 })
      .withMessage("New password must be at least 8 characters long")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
      )
      .withMessage(
        "New password must contain at least one lowercase letter, one uppercase letter, one number, and one special character"
      ),
  ],

  // User management validation
  getUsers: [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),

    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),

    query("search")
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage("Search term must not exceed 100 characters"),
  ],

  // Event management validation
  getEvents: [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),

    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),

    query("status")
      .optional()
      .isIn(["all", "published", "draft", "pending", "cancelled"])
      .withMessage("Invalid status filter"),

    query("search")
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage("Search term must not exceed 100 characters"),
  ],

  // Update event status validation
  updateEventStatus: [
    param("eventId").isMongoId().withMessage("Invalid event ID"),

    body("status")
      .isIn(["published", "draft", "pending", "cancelled"])
      .withMessage("Invalid event status"),
  ],

  // Delete user validation
  deleteUser: [param("userId").isMongoId().withMessage("Invalid user ID")],

  // Delete event validation
  deleteEvent: [param("eventId").isMongoId().withMessage("Invalid event ID")],

  // Gateway validation
  gateway: [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email address"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
};

module.exports = adminValidation;