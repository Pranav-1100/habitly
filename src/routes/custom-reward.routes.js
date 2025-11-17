const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const CustomRewardModel = require('../models/CustomReward');
const RewardModel = require('../models/Reward');

const router = express.Router();

// Get all custom rewards
router.get('/', auth, async (req, res, next) => {
  try {
    const rewards = await CustomRewardModel.findAll(req.user.id);
    const currentPoints = await RewardModel.getTotalPoints(req.user.id);
    const stats = await CustomRewardModel.getStats(req.user.id);
    res.json({ rewards, currentPoints, stats });
  } catch (error) {
    next(error);
  }
});

// Get available rewards (based on current points)
router.get('/available', auth, async (req, res, next) => {
  try {
    const currentPoints = await RewardModel.getTotalPoints(req.user.id);
    const availableRewards = await CustomRewardModel.findAvailable(req.user.id, currentPoints);
    res.json({ availableRewards, currentPoints });
  } catch (error) {
    next(error);
  }
});

// Create custom reward
router.post('/', auth, [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('points_required').isInt({ min: 1 }).withMessage('Points required must be at least 1')
], validate, async (req, res, next) => {
  try {
    const reward = await CustomRewardModel.create({
      user_id: req.user.id,
      ...req.body
    });
    res.status(201).json(reward);
  } catch (error) {
    next(error);
  }
});

// Update custom reward
router.put('/:id', auth, [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('points_required').isInt({ min: 1 }).withMessage('Points required must be at least 1')
], validate, async (req, res, next) => {
  try {
    await CustomRewardModel.update(req.params.id, req.user.id, req.body);
    const reward = await CustomRewardModel.findById(req.params.id, req.user.id);
    res.json(reward);
  } catch (error) {
    next(error);
  }
});

// Redeem custom reward
router.post('/:id/redeem', auth, async (req, res, next) => {
  try {
    const reward = await CustomRewardModel.findById(req.params.id, req.user.id);
    if (!reward) {
      return res.status(404).json({ message: 'Reward not found' });
    }

    if (reward.is_redeemed) {
      return res.status(400).json({ message: 'Reward already redeemed' });
    }

    const currentPoints = await RewardModel.getTotalPoints(req.user.id);
    if (currentPoints < reward.points_required) {
      return res.status(400).json({
        message: 'Insufficient points',
        required: reward.points_required,
        current: currentPoints
      });
    }

    await CustomRewardModel.redeem(req.params.id, req.user.id);

    res.json({
      message: 'Reward redeemed successfully!',
      reward: { ...reward, is_redeemed: true }
    });
  } catch (error) {
    next(error);
  }
});

// Delete custom reward
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const result = await CustomRewardModel.delete(req.params.id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ message: 'Reward not found or already redeemed' });
    }
    res.json({ message: 'Reward deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
