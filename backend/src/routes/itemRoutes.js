const express = require('express');
const itemService = require('../services/itemService');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res, next) => {
  try {
    const items = itemService.getAllItems(req.user.id, req.query);
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const item = itemService.getItem(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.post('/', (req, res, next) => {
  try {
    const item = itemService.addItem(req.user.id, req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const item = itemService.editItem(req.user.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const result = itemService.removeItem(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
