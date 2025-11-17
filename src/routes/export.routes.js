const express = require('express');
const auth = require('../middleware/auth.middleware');
const ExportService = require('../services/export.service');

const router = express.Router();

// Export all data to JSON
router.get('/json', auth, async (req, res, next) => {
  try {
    const result = await ExportService.exportToJSON(req.user.id);

    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.json(result.data);
  } catch (error) {
    next(error);
  }
});

// Export specific data to CSV
router.get('/csv/:dataType', auth, async (req, res, next) => {
  try {
    const { dataType } = req.params;
    const validTypes = ['habits', 'tasks', 'rewards', 'journal'];

    if (!validTypes.includes(dataType)) {
      return res.status(400).json({
        message: 'Invalid data type',
        validTypes
      });
    }

    const result = await ExportService.exportToCSV(req.user.id, dataType);

    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.data);
  } catch (error) {
    next(error);
  }
});

// Get export info/history
router.get('/info', auth, async (req, res, next) => {
  try {
    const info = await ExportService.getExportHistory(req.user.id);
    res.json(info);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
