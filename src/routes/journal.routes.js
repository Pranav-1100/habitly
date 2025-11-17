const express = require('express');
const { body, query } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const JournalModel = require('../models/Journal');

const router = express.Router();

// Get today's journal entry
router.get('/today', auth, async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const entry = await JournalModel.findByDate(req.user.id, today);
    res.json({ entry });
  } catch (error) {
    next(error);
  }
});

// Get journal entry by date
router.get('/date/:date', auth, async (req, res, next) => {
  try {
    const entry = await JournalModel.findByDate(req.user.id, req.params.date);
    res.json({ entry });
  } catch (error) {
    next(error);
  }
});

// Get recent journal entries
router.get('/recent', auth, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const entries = await JournalModel.findRecent(req.user.id, limit);
    res.json({ entries });
  } catch (error) {
    next(error);
  }
});

// Get journal entries by date range
router.get('/range', auth, [
  query('startDate').isISO8601().withMessage('Invalid start date'),
  query('endDate').isISO8601().withMessage('Invalid end date')
], validate, async (req, res, next) => {
  try {
    const entries = await JournalModel.findByDateRange(
      req.user.id,
      req.query.startDate,
      req.query.endDate
    );
    res.json({ entries });
  } catch (error) {
    next(error);
  }
});

// Create or update journal entry
router.post('/', auth, [
  body('date').isISO8601().withMessage('Invalid date'),
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required')
], validate, async (req, res, next) => {
  try {
    const entry = await JournalModel.create({
      user_id: req.user.id,
      ...req.body
    });
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

// Update journal entry
router.put('/:date', auth, [
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required')
], validate, async (req, res, next) => {
  try {
    await JournalModel.update(req.user.id, req.params.date, req.body);
    const entry = await JournalModel.findByDate(req.user.id, req.params.date);
    res.json(entry);
  } catch (error) {
    next(error);
  }
});

// Delete journal entry
router.delete('/:date', auth, async (req, res, next) => {
  try {
    await JournalModel.delete(req.user.id, req.params.date);
    res.json({ message: 'Journal entry deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Get mood statistics
router.get('/stats/mood', auth, async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const stats = await JournalModel.getMoodStats(req.user.id, days);
    res.json({ stats });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
