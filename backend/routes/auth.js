const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { apiRateLimit } = require('../middleware/security');

// Apply rate limiting to auth routes
router.use(apiRateLimit);

// POST /api/auth/register - Register new user
router.post('/register', register);

// POST /api/auth/login - Login user
router.post('/login', login);

// GET /api/auth/profile - Get current user profile (protected)
router.get('/profile', authenticateToken, getProfile);

// GET /api/auth/dashboard - Get user dashboard (protected)
const { getUserDashboard } = require('../controllers/dashboardController');
router.get('/dashboard', authenticateToken, getUserDashboard);

// PUT /api/auth/profile - Update user profile (protected)
router.put('/profile', authenticateToken, updateProfile);

module.exports = router;