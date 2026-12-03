
const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'nagrik',
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    dialect: 'mysql',

    logging: process.env.NODE_ENV === 'development'
      ? console.log
      : false,

    pool: {
      max: 5,
      min: 0,
      acquire: 60000,
      idle: 10000
    },

    dialectOptions: {
      connectTimeout: 60000,
      ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
      }
    }
  }
);

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('TiDB MySQL database connected successfully.');
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    throw error;
  }
};

module.exports = { sequelize, testConnection };
