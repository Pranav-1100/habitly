const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const TemplateModel = require('../models/Template');
const HabitModel = require('../models/Habit');

const router = express.Router();

// Get all templates
router.get('/', auth, async (req, res, next) => {
  try {
    const templates = await TemplateModel.getAll();
    res.json({ templates });
  } catch (error) {
    next(error);
  }
});

// Get single template
router.get('/:id', auth, async (req, res, next) => {
  try {
    const template = await TemplateModel.getById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    next(error);
  }
});

// Create custom template
router.post('/', auth, [
  body('name').trim().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('frequency').isIn(['daily', 'weekly', 'custom']).withMessage('Invalid frequency')
], validate, async (req, res, next) => {
  try {
    const template = await TemplateModel.create({
      ...req.body,
      created_by: req.user.id,
      is_system: 0
    });
    res.status(201).json(template);
  } catch (error) {
    next(error);
  }
});

// Use template to create habit
router.post('/:id/use', auth, async (req, res, next) => {
  try {
    const template = await TemplateModel.getById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    const habit = await HabitModel.create({
      user_id: req.user.id,
      title: template.name,
      description: template.description,
      frequency: template.frequency
    });

    res.status(201).json({ habit, message: 'Habit created from template' });
  } catch (error) {
    next(error);
  }
});

// Delete custom template
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const result = await TemplateModel.delete(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ message: 'Template not found or is a system template' });
    }
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
