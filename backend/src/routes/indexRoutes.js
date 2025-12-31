const express = require('express');

const router = express.Router();

/**
 * GET /health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /
 * API information endpoint
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'BeyondChats Article Intelligence System API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      articles: '/articles',
      scrape: 'POST /articles/scrape',
    },
  });
});

module.exports = router;
