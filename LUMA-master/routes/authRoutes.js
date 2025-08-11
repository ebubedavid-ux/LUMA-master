const express = require('express');
const upload = require('../config/multer');
const router = express.Router();
const {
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
} = require("../controllers/authController");
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.post('/signup', authLimiter, signup);
router.post('/signin', authLimiter, signin);
router.post('/social-auth', authLimiter, socialAuthController);
// router.get('/verify-email/:token', verifyEmail);
// router.post('/resend-verification-email', authLimiter, resendVerificationEmail);
router.post('/send-verification-otp', authLimiter, sendVerificationOTP);
router.post('/verify-otp', authLimiter, verifyEmailOTP);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);

// Protected routes
router.get('/profile-image', authMiddleware, getProfileImage);
router.delete('/account', authMiddleware, deleteAccount);
router.post('/logout', authMiddleware, logout);
router.post('/interests', authMiddleware, authLimiter, saveUserInterests);
router.get('/events/recommended', authMiddleware, getRecommendedEvents);
router.get('/users/:id/interests', authMiddleware, getUserInterests);
router.put('/users/:id/interests', authMiddleware, updateUserInterests);

// User profile routes
router.get("/user", authMiddleware, getProfile);
router.put(
  '/profiles',
  authMiddleware,
  upload.single('profileImage'), // Handle single file upload
  updateProfile
);
router.post("/user/email", authMiddleware, changeEmail);
router.post("/user/password", authMiddleware, changePassword);
router.get("/user/notifications", authMiddleware, getNotifications);
router.put("/user/notifications", authMiddleware, updateNotifications);

module.exports = router;





// // routes/auth.js - Updated routes file
// const express = require('express');
// const router = express.Router();
// const authController = require('../controllers/authController'); // Your updated controller
// const { authMiddleware } = require('../middleware/authMiddleware'); // Your updated middleware

// // Public routes
// router.post('/signup', authController.authLimiter, authController.signup);
// router.post('/signin', authController.authLimiter, authController.signin);
// router.post('/refresh', authController.refreshToken); // NEW: Refresh token endpoint
// router.post('/verify-otp', authController.verifyEmailOTP);
// router.post('/send-otp', authController.sendVerificationOTP);
// router.post('/forgot-password', authController.forgotPassword);
// router.post('/reset-password/:token', authController.resetPassword);
// router.post('/social-auth', authController.socialAuthController);

// // Protected routes (require authentication)
// router.post('/logout', authMiddleware, authController.logout);
// router.post('/logout-all', authMiddleware, authController.logoutAll); // NEW: Logout from all devices
// router.get('/profile', authMiddleware, authController.getProfile);
// router.put('/profile', authMiddleware, authController.updateProfile);
// router.get('/profile-image', authMiddleware, authController.getProfileImage);
// router.post('/save-interests', authMiddleware, authController.saveUserInterests);
// router.get('/recommended-events', authMiddleware, authController.getRecommendedEvents);
// router.put('/change-email', authMiddleware, authController.changeEmail);
// router.put('/change-password', authMiddleware, authController.changePassword);
// router.get('/notifications', authMiddleware, authController.getNotifications);
// router.put('/notifications', authMiddleware, authController.updateNotifications);

// // Profile management routes
// router.patch('/profile/partial', authMiddleware, authController.editProfilePartial);
// router.put('/profile/full', authMiddleware, authController.editProfileFull);
// router.delete('/account', authMiddleware, authController.deleteAccount);

// // User interests routes
// router.get('/users/:id/interests', authController.getUserInterests);
// router.put('/users/:id/interests', authController.updateUserInterests);
// router.get('/users/:id', authController.getUserById);

// // Test route to verify token
// router.get('/verify', authMiddleware, (req, res) => {
//   res.json({
//     success: true,
//     user: req.user,
//     message: 'Token is valid'
//   });
// });

// module.exports = router;