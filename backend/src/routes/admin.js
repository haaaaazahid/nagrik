const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
// const { protect, adminOnly } = require('../middleware/auth'); // Add these when ready

// For now, making them public so you can see the data, but in production these should be protected
router.get('/stats', adminController.getStats);
router.get('/heatmap', adminController.getHeatmapData);

module.exports = router;
