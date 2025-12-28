const express = require('express');
const router = express.Router();
const {
  executeQuery,
  setupSampleData,
  getHint
} = require('../controllers/queryController');
const { queryRateLimit, apiRateLimit } = require('../middleware/security');

// POST /api/query/execute - Execute SQL query (with stricter rate limiting)
router.post('/execute', queryRateLimit, executeQuery);

// POST /api/query/setup - Setup sample data for assignment
router.post('/setup', apiRateLimit, setupSampleData);

// POST /api/query/hint - Get LLM hint
router.post('/hint', apiRateLimit, getHint);

module.exports = router;