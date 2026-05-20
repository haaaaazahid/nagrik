const { sequelize } = require('../config/db');
const User = require('./user');
const Department = require('./department');
const Complaint = require('./complaint');
const Media = require('./media');
const AudioReport = require('./audioReport');
const Comment = require('./comment');
const Like = require('./like');
const Notification = require('./notification');

// User Associations
User.hasMany(Complaint, { foreignKey: 'userId', as: 'complaints' });
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
User.hasMany(Like, { foreignKey: 'userId', as: 'likes' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
User.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

// Complaint Associations
Complaint.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Complaint.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
Complaint.hasMany(Media, { foreignKey: 'complaintId', as: 'media' });
Complaint.hasMany(AudioReport, { foreignKey: 'complaintId', as: 'audioReports' });
Complaint.hasMany(Comment, { foreignKey: 'complaintId', as: 'comments' });
Complaint.hasMany(Like, { foreignKey: 'complaintId', as: 'likes' });

// Media Associations
Media.belongsTo(Complaint, { foreignKey: 'complaintId' });
Media.belongsTo(User, { foreignKey: 'userId' });

// AudioReport Associations
AudioReport.belongsTo(Complaint, { foreignKey: 'complaintId' });
AudioReport.belongsTo(User, { foreignKey: 'userId' });

// Comment Associations
Comment.belongsTo(Complaint, { foreignKey: 'complaintId' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parent' });
Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies' });

// Like Associations
Like.belongsTo(Complaint, { foreignKey: 'complaintId' });
Like.belongsTo(User, { foreignKey: 'userId' });

// Department Associations
Department.hasMany(Complaint, { foreignKey: 'departmentId', as: 'complaints' });
Department.hasMany(User, { foreignKey: 'departmentId', as: 'staff' });

module.exports = {
  sequelize,
  User,
  Department,
  Complaint,
  Media,
  AudioReport,
  Comment,
  Like,
  Notification
};
