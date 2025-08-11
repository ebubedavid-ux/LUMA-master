const express = require('express');
const router = express.Router();
const { sendContactMessage } = require('../controllers/contactController');
const { authLimiter } = require('../controllers/authController');

router.post('/', authLimiter, sendContactMessage);

module.exports = router;