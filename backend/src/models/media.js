const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Media = sequelize.define('Media', {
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
  type: {
    type: DataTypes.ENUM('image', 'video'),
    allowNull: false
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  publicId: {
    type: DataTypes.STRING(255),
    field: 'public_id'
  }
}, {
  tableName: 'media',
  timestamps: false
});

module.exports = Media;
