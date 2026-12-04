const { Complaint, Department, Media, AudioReport, Comment, Like, User, Notification, sequelize } = require('../models');
const socketService = require('../services/socket');
const { cloudinary } = require('../middleware/upload');
const crypto = require('crypto');

const generateComplaintId = () => {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NGK-${year}-${rand}`;
};

exports.createComplaint = async (req, res) => {
  let transaction;
  try {
    const { title, description, category, latitude, longitude, address, priority, transcript } = req.body;
    const userId = req.user.id;

    if (typeof title !== 'string' || !title.trim() || typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ message: 'Title and category are required.' });
    }

    const cleanTitle = title.trim();
    const cleanDescription = typeof description === 'string' ? description.trim() : '';
    const cleanAddress = typeof address === 'string' ? address.trim() : '';
    const cleanTranscript = typeof transcript === 'string' ? transcript.trim() : '';
    const allowedPriorities = ['Low', 'Medium', 'High', 'Emergency'];

    if (cleanTitle.length > 150) {
      return res.status(400).json({ message: 'Title must be 150 characters or fewer.' });
    }
    if (cleanDescription.length > 10000 || cleanAddress.length > 500 || cleanTranscript.length > 10000) {
      return res.status(400).json({ message: 'Description, address, or transcript exceeds the allowed length.' });
    }
    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({ message: 'Invalid complaint priority.' });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
        lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: 'A valid complaint location is required.' });
    }

    const department = await Department.findOne({ where: { code: category.trim() } });
    if (!department) {
      return res.status(400).json({ message: 'Select a valid complaint category.' });
    }

    transaction = await sequelize.transaction();
    const complaint = await Complaint.create({
      complaintId: generateComplaintId(),
      userId,
      title: cleanTitle,
      description: cleanDescription || 'No description provided',
      category: category.trim(),
      latitude: lat,
      longitude: lng,
      address: cleanAddress,
      priority: priority || 'Medium',
      departmentId: department ? department.id : null,
      status: 'Pending'
    }, { transaction });

    const files = req.files || {};
    const mediaRows = [
      ...(files.images || []).map(file => ({
        complaintId: complaint.id,
        userId,
        type: 'image',
        url: file.path,
        publicId: file.filename
      })),
      ...(files.videos || []).map(file => ({
        complaintId: complaint.id,
        userId,
        type: 'video',
        url: file.path,
        publicId: file.filename
      }))
    ];

    if (mediaRows.length) {
      await Media.bulkCreate(mediaRows, { transaction });
    }

    if (files.audio?.[0]) {
      await AudioReport.create({
        complaintId: complaint.id,
        userId,
        url: files.audio[0].path,
        transcript: cleanTranscript || null
      }, { transaction });
    }

    await transaction.commit();
    transaction = null;

    const fullComplaint = await Complaint.findByPk(complaint.id, {
      include: [
        { model: Media, as: 'media' },
        { model: AudioReport, as: 'audioReports' },
        { model: User, as: 'user', attributes: ['name', 'profilePhoto'] },
        { model: Department, as: 'department' }
      ]
    });

    socketService.emitToAll('new_complaint', fullComplaint);
    return res.status(201).json({
      message: 'Complaint submitted successfully',
      complaint: fullComplaint
    });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Create Complaint Error:', error);
    return res.status(500).json({
      message: 'Unable to submit complaint. Please try again.'
    });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const { status, category, trending, userId, priority } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const where = { status: { [require('sequelize').Op.ne]: 'Rejected' } };

    if (status && status !== 'Rejected') where.status = status;
    if (category) where.category = category;
    if (trending === 'true') where.isTrending = true;
    if (userId) where.userId = userId;
    if (priority) where.priority = priority;

    const result = await Complaint.findAndCountAll({
      where,
      attributes: [
        'id', 'complaintId', 'userId', 'title', 'description', 'category',
        'latitude', 'longitude', 'address', 'priority', 'status',
        'departmentId', 'isTrending', 'verificationCount', 'created_at'
      ],
      include: [
        { model: Media, as: 'media', attributes: ['id', 'type', 'url'] },
        { model: Like, as: 'likes', attributes: ['id', 'userId'] },
        { model: Comment, as: 'comments', attributes: ['id'] },
        { model: User, as: 'user', attributes: ['name', 'profilePhoto'] },
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] }
      ],
      distinct: true,
      order: [['created_at', 'DESC']],
      limit,
      offset: (page - 1) * limit
    });

    res.json({
      complaints: result.rows,
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit)
    });
  } catch (error) {
    console.error('Get Complaints Error:', error);
    res.status(500).json({ message: 'Unable to fetch reports.' });
  }
};

exports.getAdminComplaints = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;
    const { status, category, priority, search } = req.query;
    const where = {};

    if (status) where.status = status;
    if (category) where.category = category;
    if (priority) where.priority = priority;
    if (search) {
      const { Op } = require('sequelize');
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { complaintId: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } }
      ];
    }

    const result = await Complaint.findAndCountAll({
      where,
      attributes: [
        'id', 'complaintId', 'title', 'category', 'priority',
        'status', 'address', 'created_at'
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    res.json({
      complaints: result.rows,
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit)
    });
  } catch (error) {
    console.error('Get admin complaints error:', error);
    res.status(500).json({ message: 'Failed to fetch reports' });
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

    if (typeof content !== 'string' || !content.trim() || content.trim().length > 2000) {
      return res.status(400).json({ message: 'Comment must contain 1 to 2,000 characters.' });
    }

    const complaint = await Complaint.findOne({ where: { complaintId: req.params.id } });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    let validatedParentId = null;
    if (parentId !== undefined && parentId !== null && parentId !== '') {
      const parsedParentId = Number(parentId);
      if (!Number.isSafeInteger(parsedParentId) || parsedParentId <= 0) {
        return res.status(400).json({ message: 'Invalid parent comment.' });
      }
      const parentComment = await Comment.findOne({
        where: { id: parsedParentId, complaintId: complaint.id }
      });
      if (!parentComment) {
        return res.status(400).json({ message: 'Parent comment does not belong to this report.' });
      }
      validatedParentId = parsedParentId;
    }

    const comment = await Comment.create({
      complaintId: complaint.id,
      userId: req.user.id,
      parentId: validatedParentId,
      content: content.trim()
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
        message: `${user.name} commented: "${content.trim().substring(0, 50)}"`,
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
    const allowedStatuses = ['Pending', 'In Review', 'Resolved', 'Rejected'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid complaint status' });
    }

    const complaint = await Complaint.findOne({ where: { complaintId: req.params.id } });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Department staff may only update complaints assigned to their own department.
    if (req.user.role === 'department' &&
        (!req.user.departmentId || Number(req.user.departmentId) !== Number(complaint.departmentId))) {
      return res.status(403).json({ message: 'You can only update reports assigned to your department' });
    }

    complaint.status = status;
    await complaint.save();

    // Rejection changes status only. Evidence is retained until an admin explicitly deletes the rejected report.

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
    res.json({
      message: 'Status updated',
      complaint,
      ...(evidenceCleanupWarning ? { warning: evidenceCleanupWarning } : {})
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteComplaint = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const complaint = await Complaint.findOne({
      where: { complaintId: req.params.id }
    });
    if (!complaint) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Permanent deletion is deliberately restricted to rejected reports.
    if (complaint.status !== 'Rejected') {
      await transaction.rollback();
      return res.status(409).json({ message: 'Only rejected reports can be permanently deleted.' });
    }

    const [mediaItems, audioItems] = await Promise.all([
      Media.findAll({ where: { complaintId: complaint.id } }),
      AudioReport.findAll({ where: { complaintId: complaint.id } })
    ]);

    // Remove cloud assets first. If storage cleanup fails, retain the report
    // and its database references so an admin can retry safely.
    const assets = [
      ...mediaItems.map(item => ({
        publicId: item.publicId,
        resourceType: item.type === 'image' ? 'image' : 'video'
      })),
      ...audioItems.map(item => {
        try {
          const parsedUrl = new URL(item.url);
          const uploadPath = parsedUrl.pathname.split('/upload/')[1] || '';
          const publicId = uploadPath
            .replace(/^.*?\\/v\\d+\\//, '')
            .replace(/\\.[^/.]+$/, '');
          return { publicId, resourceType: 'video' };
        } catch {
          return { publicId: null, resourceType: 'video' };
        }
      })
    ];

    for (const asset of assets) {
      if (!asset.publicId) {
        await transaction.rollback();
        return res.status(502).json({ message: 'Could not identify every stored attachment. Report was not deleted.' });
      }
      const result = await cloudinary.uploader.destroy(asset.publicId, {
        resource_type: asset.resourceType
      });
      if (!['ok', 'not found'].includes(result?.result)) {
        await transaction.rollback();
        return res.status(502).json({ message: 'Could not delete all attachments. Report was not deleted; please retry.' });
      }
    }

    // Remove dependent rows explicitly rather than relying on DB cascade rules.
    await Comment.destroy({ where: { complaintId: complaint.id, parentId: { [require('sequelize').Op.ne]: null } }, transaction });
    await Comment.destroy({ where: { complaintId: complaint.id, parentId: null }, transaction });
    await Like.destroy({ where: { complaintId: complaint.id }, transaction });
    await Media.destroy({ where: { complaintId: complaint.id }, transaction });
    await AudioReport.destroy({ where: { complaintId: complaint.id }, transaction });
    await Notification.destroy({ where: { relatedId: complaint.id }, transaction });
    await complaint.destroy({ transaction });

    await transaction.commit();
    socketService.emitToAll('complaint_deleted', { complaintId: req.params.id });
    return res.json({ message: 'Rejected report and its attachments permanently deleted.' });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();
    console.error('Delete rejected report error:', error);
    return res.status(500).json({ message: 'Unable to delete rejected report.' });
  }
};
