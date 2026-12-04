const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload, uploadToCloudinary } = require('../middleware/upload');

// Public routes
router.get('/', complaintController.getComplaints);
router.get('/admin-feed', protect, authorize('admin'), complaintController.getAdminComplaints);
router.get('/:id', complaintController.getComplaintById);

// Protected routes
router.post('/',
  protect,
  upload.fields([
    { name: 'images', maxCount: 5 },
    { name: 'videos', maxCount: 2 },
    { name: 'audio', maxCount: 1 }
  ]),
  uploadToCloudinary,
  complaintController.createComplaint
);

router.post('/:id/like', protect, complaintController.likeComplaint);
router.post('/:id/comment', protect, complaintController.addComment);
router.post('/:id/verify', protect, complaintController.verifyComplaint);

router.put('/:id/status', protect, authorize('admin', 'department'), complaintController.updateStatus);

// Admin only
router.delete('/:id', protect, authorize('admin'), complaintController.deleteComplaint);

module.exports = router;