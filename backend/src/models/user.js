const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true
  },
  googleId: {
    type: DataTypes.STRING,
    field: 'google_id',
    unique: true,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  profilePhoto: {
    type: DataTypes.STRING,
    field: 'profile_photo',
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('citizen', 'admin', 'department'),
    defaultValue: 'citizen'
  },
  departmentId: {
    type: DataTypes.INTEGER,
    field: 'department_id',
    allowNull: true
  },
  lastLogin: {
    type: DataTypes.DATE,
    field: 'last_login',
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = User;
