const express = require('express');
const { body } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const CategoryModel = require('../models/Category');

const router = express.Router();

// Get all categories
router.get('/', auth, async (req, res, next) => {
  try {
    const categories = await CategoryModel.findAll(req.user.id);
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

// Create category
router.post('/', auth, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
], validate, async (req, res, next) => {
  try {
    const category = await CategoryModel.create({
      user_id: req.user.id,
      ...req.body
    });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
});

// Update category
router.put('/:id', auth, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
], validate, async (req, res, next) => {
  try {
    await CategoryModel.update(req.params.id, req.user.id, req.body);
    const category = await CategoryModel.findById(req.params.id, req.user.id);
    res.json(category);
  } catch (error) {
    next(error);
  }
});

// Delete category
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await CategoryModel.delete(req.params.id, req.user.id);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Add category to habit
router.post('/:categoryId/habits/:habitId', auth, async (req, res, next) => {
  try {
    await CategoryModel.addToHabit(req.params.habitId, req.params.categoryId);
    res.json({ message: 'Category added to habit' });
  } catch (error) {
    next(error);
  }
});

// Remove category from habit
router.delete('/:categoryId/habits/:habitId', auth, async (req, res, next) => {
  try {
    await CategoryModel.removeFromHabit(req.params.habitId, req.params.categoryId);
    res.json({ message: 'Category removed from habit' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
