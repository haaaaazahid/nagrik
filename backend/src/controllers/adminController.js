const { Complaint, User, Department, sequelize } = require('../models');
const { Op } = require('sequelize');

const getStats = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Run independent aggregate queries concurrently instead of waiting
    // for each database round-trip one by one.
    const [
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      categoryStats,
      dailyStats
    ] = await Promise.all([
      Complaint.count(),
      Complaint.count({ where: { status: 'Pending' } }),
      Complaint.count({ where: { status: 'Resolved' } }),
      Complaint.findAll({
        attributes: [
          'category',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['category']
      }),
      Complaint.findAll({
        attributes: [
          [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { created_at: { [Op.gte]: sevenDaysAgo } },
        group: [sequelize.fn('DATE', sequelize.col('created_at'))],
        order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']]
      })
    ]);

    res.json({
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      categoryStats,
      dailyStats
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics' });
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

const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'profilePhoto', 'created_at'],
      order: [['created_at', 'DESC']]
    });
    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin', 'citizen'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be admin or citizen.' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.update({ role });
    res.json({ message: 'Role updated successfully', user });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ message: 'Failed to update role' });
  }
};

module.exports = {
  getStats,
  getHeatmapData,
  getUsers,
  updateUserRole
};