const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const SubtaskModel = require('../models/Subtask');

const router = express.Router();

// Get subtasks for a task
router.get('/task/:taskId', auth, async (req, res, next) => {
  try {
    const subtasks = await SubtaskModel.findByTask(req.params.taskId, req.user.id);
    const progress = await SubtaskModel.getProgress(req.params.taskId, req.user.id);
    res.json({ subtasks, progress });
  } catch (error) {
    next(error);
  }
});

// Create subtask
router.post('/', auth, [
  body('task_id').isInt().withMessage('Task ID is required'),
  body('title').trim().isLength({ min: 2 }).withMessage('Title must be at least 2 characters')
], validate, async (req, res, next) => {
  try {
    const subtask = await SubtaskModel.create({
      user_id: req.user.id,
      ...req.body
    });
    res.status(201).json(subtask);
  } catch (error) {
    next(error);
  }
});

// Update subtask
router.put('/:id', auth, [
  body('title').trim().isLength({ min: 2 }).withMessage('Title must be at least 2 characters')
], validate, async (req, res, next) => {
  try {
    await SubtaskModel.update(req.params.id, req.user.id, req.body);
    const subtask = await SubtaskModel.findById(req.params.id, req.user.id);
    res.json(subtask);
  } catch (error) {
    next(error);
  }
});

// Toggle subtask completion
router.patch('/:id/toggle', auth, async (req, res, next) => {
  try {
    const { completed = true } = req.body;
    await SubtaskModel.toggleComplete(req.params.id, req.user.id, completed);
    const subtask = await SubtaskModel.findById(req.params.id, req.user.id);
    res.json(subtask);
  } catch (error) {
    next(error);
  }
});

// Delete subtask
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await SubtaskModel.delete(req.params.id, req.user.id);
    res.json({ message: 'Subtask deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
