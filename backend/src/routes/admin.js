const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin endpoints require an authenticated admin account.
router.use(protect, authorize('admin'));

router.get('/stats', adminController.getStats);
router.get('/heatmap', adminController.getHeatmapData);
router.get('/users', adminController.getUsers);

// Role changes are intentionally not exposed here.
// The current User model has no super_admin role, so allowing a normal
// admin to grant admin privileges would create a privilege-escalation path.

module.exports = router;
