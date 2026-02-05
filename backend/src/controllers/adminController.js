// backend/src/controllers/adminController.js
// Admin Controller with Real-Time User Counting

const User = require('../models/User');

// GET /api/admin/dashboard - Admin Dashboard Overview
exports.getDashboard = async (req, res) => {
  try {
    // REAL-TIME USER COUNT - Direct query to live database, no cache
    const totalUsers = await User.countDocuments({});
    
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    const unverifiedUsers = await User.countDocuments({ isVerified: false });
    
    // Recent users (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Recent users list
    const recentUsersList = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email createdAt isVerified')
      .lean();

    res.json({
      success: true,
      data: {
        totalUsers, // LIVE COUNT FROM DATABASE
        verifiedUsers,
        unverifiedUsers,
        recentUsers,
        recentUsersList,
      },
    });
  } catch (error) {
    console.error('❌ Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
    });
  }
};

// Add other admin functions here
// exports.getUsers = async (req, res) => { ... }
// exports.deleteUser = async (req, res) => { ... }
