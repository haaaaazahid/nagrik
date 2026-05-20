const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Complaint = sequelize.define('Complaint', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true
  },
  complaintId: {
    type: DataTypes.STRING(20),
    field: 'complaint_id',
    unique: true,
    allowNull: false
  },
  userId: {
    type: DataTypes.BIGINT,
    field: 'user_id',
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  audioTranscript: {
    type: DataTypes.TEXT,
    field: 'audio_transcript'
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT
  },
  priority: {
    type: DataTypes.ENUM('Low', 'Medium', 'High', 'Emergency'),
    defaultValue: 'Medium'
  },
  status: {
    type: DataTypes.ENUM('Pending', 'In Review', 'Resolved', 'Rejected'),
    defaultValue: 'Pending'
  },
  departmentId: {
    type: DataTypes.INTEGER,
    field: 'department_id',
    allowNull: true
  },
  isTrending: {
    type: DataTypes.BOOLEAN,
    field: 'is_trending',
    defaultValue: false
  },
  verificationCount: {
    type: DataTypes.INTEGER,
    field: 'verification_count',
    defaultValue: 0
  }
}, {
  tableName: 'complaints',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Complaint;