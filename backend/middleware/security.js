const rateLimit = require('express-rate-limit');

// SQL injection prevention
const sanitizeSQL = (query) => {
  const dangerousPatterns = [
    /drop\s+table/i,
    /drop\s+database/i,
    /delete\s+from/i,
    /truncate/i,
    /alter\s+table/i,
    /create\s+table/i,
    /insert\s+into/i,
    /update\s+set/i,
    /grant/i,
    /revoke/i,
    /--/g,
    /\/\*/g,
    /\*\//g
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(query)) {
      throw new Error('Query contains potentially dangerous operations');
    }
  }

  return query.trim();
};

// Rate limiting for API endpoints
const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// Query execution rate limiting (more restrictive)
const queryRateLimit = createRateLimit(60 * 1000, 20); // 20 queries per minute

// General API rate limiting
const apiRateLimit = createRateLimit(15 * 60 * 1000, 100); // 100 requests per 15 minutes

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.message.includes('dangerous operations')) {
    return res.status(400).json({
      error: 'Invalid query: Contains prohibited operations',
      details: 'Only SELECT statements are allowed'
    });
  }

  if (err.code === '42P01') {
    return res.status(400).json({
      error: 'Table does not exist',
      details: 'Please check your table names'
    });
  }

  if (err.code === '42703') {
    return res.status(400).json({
      error: 'Column does not exist',
      details: 'Please check your column names'
    });
  }

  res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

module.exports = {
  sanitizeSQL,
  queryRateLimit,
  apiRateLimit,
  errorHandler
};