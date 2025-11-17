const express = require('express');
const { body, query } = require('express-validator');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const TimeLogModel = require('../models/TimeLog');

const router = express.Router();

// Start time tracking
router.post('/start', auth, [
  body('entity_type').isIn(['habit', 'task']).withMessage('Invalid entity type'),
  body('entity_id').isInt().withMessage('Entity ID is required')
], validate, async (req, res, next) => {
  try {
    const timeLog = await TimeLogModel.start({
      user_id: req.user.id,
      start_time: new Date().toISOString(),
      ...req.body
    });
    res.status(201).json(timeLog);
  } catch (error) {
    next(error);
  }
});

// Stop time tracking
router.patch('/:id/stop', auth, async (req, res, next) => {
  try {
    const result = await TimeLogModel.stop(
      req.params.id,
      req.user.id,
      new Date().toISOString()
    );
    res.json({ message: 'Time tracking stopped', duration_seconds: result.duration_seconds });
  } catch (error) {
    next(error);
  }
});

// Get time logs for an entity
router.get('/', auth, [
  query('entity_type').isIn(['habit', 'task']).withMessage('Invalid entity type'),
  query('entity_id').isInt().withMessage('Entity ID is required')
], validate, async (req, res, next) => {
  try {
    const logs = await TimeLogModel.findByEntity(
      req.query.entity_type,
      req.query.entity_id,
      req.user.id
    );
    const totalTime = await TimeLogModel.getTotalTime(
      req.query.entity_type,
      req.query.entity_id,
      req.user.id
    );
    res.json({ logs, totalTime });
  } catch (error) {
    next(error);
  }
});

// Get active time logs
router.get('/active', auth, async (req, res, next) => {
  try {
    const activeLogs = await TimeLogModel.findActive(req.user.id);
    res.json({ activeLogs });
  } catch (error) {
    next(error);
  }
});

// Get time tracking statistics
router.get('/stats', auth, async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const stats = await TimeLogModel.getStats(req.user.id, days);
    res.json({ stats });
  } catch (error) {
    next(error);
  }
});

// Delete time log
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await TimeLogModel.delete(req.params.id, req.user.id);
    res.json({ message: 'Time log deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
