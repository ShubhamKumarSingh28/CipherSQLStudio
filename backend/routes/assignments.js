const express = require('express');
const router = express.Router();
const {
  getAllAssignments,
  getAssignmentById,
  saveProgress,
  getUserProgress
} = require('../controllers/assignmentController');
const { apiRateLimit } = require('../middleware/security');
const { optionalAuth, authenticateToken } = require('../middleware/auth');

// Apply rate limiting to all assignment routes
router.use(apiRateLimit);

// GET /api/assignments - Get all assignments
router.get('/', getAllAssignments);

// GET /api/assignments/:id - Get specific assignment
router.get('/:id', getAssignmentById);

// POST /api/assignments/progress - Save user progress (requires auth)
router.post('/progress', authenticateToken, saveProgress);

// GET /api/assignments/:assignmentId/progress - Get user progress
router.get('/:assignmentId/progress', optionalAuth, getUserProgress);

module.exports = router;