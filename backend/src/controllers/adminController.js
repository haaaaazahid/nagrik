const { Complaint, User, Department, sequelize } = require('../models');
const { Op } = require('sequelize');

const getStats = async (req, res) => {
  try {
    const totalComplaints = await Complaint.count();
    const pendingComplaints = await Complaint.count({ where: { status: 'Pending' } });
    const resolvedComplaints = await Complaint.count({ where: { status: 'Resolved' } });
    
    // Category stats
    const categoryStats = await Complaint.findAll({
      attributes: [
        'category',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['category']
    });

    // Daily stats (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailyStats = await Complaint.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        created_at: { [Op.gte]: sevenDaysAgo }
      },
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']]
    });

    res.json({
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      categoryStats,
      dailyStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHeatmapData = async (req, res) => {
  try {
    const complaints = await Complaint.findAll({
      attributes: ['latitude', 'longitude', 'status', 'category'],
      limit: 1000
    });
    res.json({ complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStats,
  getHeatmapData
};
