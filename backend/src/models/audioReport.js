const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const AudioReport = sequelize.define('AudioReport', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true
  },
  complaintId: {
    type: DataTypes.BIGINT,
    field: 'complaint_id',
    allowNull: false
  },
  userId: {
    type: DataTypes.BIGINT,
    field: 'user_id',
    allowNull: false
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  transcript: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'audio_reports',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = AudioReport;
