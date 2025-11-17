const express = require('express');
const { body, query } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const NoteModel = require('../models/Note');

const router = express.Router();

// Get notes for an entity
router.get('/', auth, [
  query('entity_type').isIn(['habit', 'task']).withMessage('Invalid entity type'),
  query('entity_id').isInt().withMessage('Entity ID is required')
], validate, async (req, res, next) => {
  try {
    const notes = await NoteModel.findByEntity(
      req.query.entity_type,
      req.query.entity_id,
      req.user.id
    );
    res.json({ notes });
  } catch (error) {
    next(error);
  }
});

// Create note
router.post('/', auth, [
  body('entity_type').isIn(['habit', 'task']).withMessage('Invalid entity type'),
  body('entity_id').isInt().withMessage('Entity ID is required'),
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required')
], validate, async (req, res, next) => {
  try {
    const note = await NoteModel.create({
      user_id: req.user.id,
      ...req.body
    });
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
});

// Update note
router.put('/:id', auth, [
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required')
], validate, async (req, res, next) => {
  try {
    await NoteModel.update(req.params.id, req.user.id, req.body.content);
    const note = await NoteModel.findById(req.params.id, req.user.id);
    res.json(note);
  } catch (error) {
    next(error);
  }
});

// Delete note
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await NoteModel.delete(req.params.id, req.user.id);
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
