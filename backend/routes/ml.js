// routes/ml.js — Proxy to Python Flask ML microservice
const express = require('express');
const fetch   = require('node-fetch');
const { authMiddleware } = require('../middleware/auth');
const router  = express.Router();

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// POST /api/ml/predict — forward to Flask ML service
router.post('/predict', authMiddleware, async (req, res, next) => {
  try {
    const response = await fetch(`${ML_URL}/predict`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(req.body),
    });
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: 'ML service error', detail: errText });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    // If ML service is down, return meaningful error
    if (err.code === 'ECONNREFUSED')
      return res.status(503).json({ error: 'ML service unavailable. Start the Flask service on port 5001.' });
    next(err);
  }
});

module.exports = router;
