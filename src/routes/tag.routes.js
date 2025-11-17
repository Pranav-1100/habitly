const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const TagModel = require('../models/Tag');

const router = express.Router();

// Get all tags
router.get('/', auth, async (req, res, next) => {
  try {
    const tags = await TagModel.findAll(req.user.id);
    res.json({ tags });
  } catch (error) {
    next(error);
  }
});

// Create tag
router.post('/', auth, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
], validate, async (req, res, next) => {
  try {
    const tag = await TagModel.create({
      user_id: req.user.id,
      ...req.body
    });
    res.status(201).json(tag);
  } catch (error) {
    next(error);
  }
});

// Update tag
router.put('/:id', auth, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
], validate, async (req, res, next) => {
  try {
    await TagModel.update(req.params.id, req.user.id, req.body);
    const tag = await TagModel.findById(req.params.id, req.user.id);
    res.json(tag);
  } catch (error) {
    next(error);
  }
});

// Delete tag
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await TagModel.delete(req.params.id, req.user.id);
    res.json({ message: 'Tag deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Add tag to habit
router.post('/:tagId/habits/:habitId', auth, async (req, res, next) => {
  try {
    await TagModel.addToHabit(req.params.habitId, req.params.tagId);
    res.json({ message: 'Tag added to habit' });
  } catch (error) {
    next(error);
  }
});

// Remove tag from habit
router.delete('/:tagId/habits/:habitId', auth, async (req, res, next) => {
  try {
    await TagModel.removeFromHabit(req.params.habitId, req.params.tagId);
    res.json({ message: 'Tag removed from habit' });
  } catch (error) {
    next(error);
  }
});

// Add tag to task
router.post('/:tagId/tasks/:taskId', auth, async (req, res, next) => {
  try {
    await TagModel.addToTask(req.params.taskId, req.params.tagId);
    res.json({ message: 'Tag added to task' });
  } catch (error) {
    next(error);
  }
});

// Remove tag from task
router.delete('/:tagId/tasks/:taskId', auth, async (req, res, next) => {
  try {
    await TagModel.removeFromTask(req.params.taskId, req.params.tagId);
    res.json({ message: 'Tag removed from task' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
