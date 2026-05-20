const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(10),
    unique: true,
    allowNull: false
  }
}, {
  tableName: 'departments',
  timestamps: false // No created_at/updated_at in schema for this table
});

module.exports = Department;
