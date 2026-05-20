const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Like = sequelize.define('Like', {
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
  }
}, {
  tableName: 'likes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      unique: true,
      fields: ['complaint_id', 'user_id']
    }
  ]
});

module.exports = Like;
