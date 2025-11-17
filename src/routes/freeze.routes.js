const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const StreakFreezeModel = require('../models/StreakFreeze');

const router = express.Router();

// Freeze a habit for a date (protect streak)
router.post('/', auth, [
  body('habit_id').isInt().withMessage('Habit ID is required'),
  body('freeze_date').isISO8601().withMessage('Invalid date')
], validate, async (req, res, next) => {
  try {
    // Check available freezes
    const freezeAvailability = await StreakFreezeModel.countAvailable(req.user.id);

    if (freezeAvailability.available <= 0) {
      return res.status(400).json({
        message: 'No freeze days available',
        used: freezeAvailability.used,
        max: freezeAvailability.max
      });
    }

    const freeze = await StreakFreezeModel.create({
      user_id: req.user.id,
      ...req.body
    });

    const newAvailability = await StreakFreezeModel.countAvailable(req.user.id);

    res.status(201).json({
      freeze,
      freezesRemaining: newAvailability.available
    });
  } catch (error) {
    next(error);
  }
});

// Get freezes for a habit
router.get('/habit/:habitId', auth, async (req, res, next) => {
  try {
    const freezes = await StreakFreezeModel.findByHabit(req.params.habitId, req.user.id);
    res.json({ freezes });
  } catch (error) {
    next(error);
  }
});

// Check available freeze days
router.get('/available', auth, async (req, res, next) => {
  try {
    const freezeAvailability = await StreakFreezeModel.countAvailable(req.user.id);
    res.json(freezeAvailability);
  } catch (error) {
    next(error);
  }
});

// Delete freeze
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await StreakFreezeModel.delete(req.params.id, req.user.id);
    res.json({ message: 'Freeze removed successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
