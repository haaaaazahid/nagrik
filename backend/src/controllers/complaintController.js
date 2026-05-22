const { Complaint, Department, Media, AudioReport, Comment, Like, User, Notification, sequelize } = require('../models');
const { extractGeoData } = require('../utils/geo');
const socketService = require('../services/socket');
const crypto = require('crypto');

const generateComplaintId = () => {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NGK-${year}-${rand}`;
};

exports.createComplaint = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { title, description, category, latitude, longitude, address, priority } = req.body;
    const userId = req.user.id;

    let finalLat = parseFloat(latitude) || 0;
    let finalLng = parseFloat(longitude) || 0;

    const department = await Department.findOne({ where: { code: category } }) ||
      await Department.findOne({ where: { code: 'ROADS' } });

    const complaint = await Complaint.create({
      complaintId: generateComplaintId(),
      userId,
      title,
      description: description || 'No description provided',
      category,
      latitude: finalLat,
      longitude: finalLng,
      address: address || '',
      priority: priority || 'Medium',
      departmentId: department ? department.id : null,
      status: 'Pending'
    }, { transaction: t });

    // Handle image uploads
    if (req.files) {
      const mediaRecords = [];

      if (req.files['images']) {
        for (const file of req.files['images']) {
          mediaRecords.push({
            complaintId: complaint.id,
            userId,
            type: 'image',
            url: file.path,
            publicId: file.filename
          });
        }
      }

      if (req.files['videos']) {
        for (const file of req.files['videos']) {
          mediaRecords.push({
            complaintId: complaint.id,
            userId,
            type: 'video',
            url: file.path,
            publicId: file.filename
          });
        }
      }

      if (mediaRecords.length > 0) {
        await Media.bulkCreate(mediaRecords, { transaction: t });
      }
    }

    await t.commit();

    const fullComplaint = await Complaint.findByPk(complaint.id, {
      include: [
        { model: Media, as: 'media' },
        { model: User, as: 'user', attributes: ['name', 'profilePhoto'] },
        { model: Department, as: 'department' }
      ]
    });

    socketService.emitToAll('new_complaint', fullComplaint);

    res.status(201).json({
      message: 'Complaint submitted successfully',
      complaint: fullComplaint
    });

  } catch (error) {
    await t.rollback();
    console.error('Create Complaint Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const { status, category, trending, userId } = req.query;
    const where = {};

    if (status) where.status = status;
    if (category) where.category = category;
    if (trending === 'true') where.isTrending = true;
    if (userId) where.userId = userId;

    const complaints = await Complaint.findAll({
      where,
      include: [
        { model: Media, as: 'media' },
        { model: Like, as: 'likes' },
        { model: Comment, as: 'comments', include: [{ model: User, as: 'user', attributes: ['name', 'profilePhoto'] }] },
        { model: User, as: 'user', attributes: ['name', 'profilePhoto'] },
        { model: Department, as: 'department' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ complaints });
  } catch (error) {
    console.error('Get Complaints Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      where: { complaintId: req.params.id },
      include: [
        { model: Media, as: 'media' },
        { model: AudioReport, as: 'audioReports' },
        { model: Like, as: 'likes' },
        { model: Comment, as: 'comments', include: [{ model: User, as: 'user', attributes: ['name', 'profilePhoto'] }] },
        { model: User, as: 'user', attributes: ['name', 'profilePhoto'] },
        { model: Department, as: 'department' }
      ]
    });

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ complaint });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.likeComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ where: { complaintId: req.params.id } });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const userId = req.user.id;
    const [like, created] = await Like.findOrCreate({
      where: { complaintId: complaint.id, userId }
    });

    if (!created) {
      await like.destroy();
      return res.json({ message: 'Unliked', liked: false });
    }

    if (complaint.userId !== userId) {
      await Notification.create({
        userId: complaint.userId,
        type: 'like',
        title: 'Someone boosted your report!',
        message: `Your report "${complaint.title}" received a boost.`,
        relatedId: complaint.id
      });
      socketService.emitToUser(complaint.userId, 'notification', {
        type: 'like',
        message: `Your report "${complaint.title}" received a boost.`
      });
    }

    res.json({ message: 'Liked', liked: true });
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { content, parentId } = req.body;

    const complaint = await Complaint.findOne({ where: { complaintId: req.params.id } });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const comment = await Comment.create({
      complaintId: complaint.id,
      userId: req.user.id,
      parentId: parentId || null,
      content
    });

    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'name', 'profilePhoto']
    });

    const fullComment = {
      id: comment.id,
      content: comment.content,
      complaintId: comment.complaintId,
      created_at: comment.created_at || new Date(),
      user: { id: user.id, name: user.name, profilePhoto: user.profilePhoto }
    };

    if (complaint.userId !== req.user.id) {
      await Notification.create({
        userId: complaint.userId,
        type: 'comment',
        title: 'New comment on your report!',
        message: `${user.name} commented: "${content.substring(0, 50)}"`,
        relatedId: complaint.id
      });
      socketService.emitToUser(complaint.userId, 'notification', {
        type: 'comment',
        message: `${user.name} commented on your report.`
      });
    }

    socketService.emitToAll(`new_comment_${req.params.id}`, fullComment);
    res.status(201).json({ comment: fullComment });

  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.verifyComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ where: { complaintId: req.params.id } });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.verificationCount += 1;
    if (complaint.verificationCount >= 10) complaint.isTrending = true;
    await complaint.save();

    if (complaint.userId !== req.user.id) {
      await Notification.create({
        userId: complaint.userId,
        type: 'verify',
        title: 'Your report was verified!',
        message: `A citizen verified your report "${complaint.title}". Total verifications: ${complaint.verificationCount}`,
        relatedId: complaint.id
      });
      socketService.emitToUser(complaint.userId, 'notification', {
        type: 'verify',
        message: `Your report "${complaint.title}" was verified!`
      });
    }

    res.json({ message: 'Verified', verificationCount: complaint.verificationCount });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await Complaint.findOne({ where: { complaintId: req.params.id } });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.status = status;
    await complaint.save();

    await Notification.create({
      userId: complaint.userId,
      type: 'status',
      title: 'Report status updated!',
      message: `Your report "${complaint.title}" is now ${status}.`,
      relatedId: complaint.id
    });
    socketService.emitToUser(complaint.userId, 'notification', {
      type: 'status',
      message: `Your report "${complaint.title}" is now ${status}.`
    });

    socketService.emitToAll('status_update', { complaintId: complaint.complaintId, status });
    res.json({ message: 'Status updated', complaint });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};