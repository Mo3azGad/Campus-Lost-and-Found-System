const express = require('express');
const authService = require('../services/authService');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});

module.exports = router;
