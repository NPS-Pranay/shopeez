const User = require('../models/User');
const Stock = require('../models/Stock');
const Transaction = require('../models/Transaction');
const Portfolio = require('../models/Portfolio');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    // Return all users except passwords
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    return sendSuccess(res, users, 'Users retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get all transactions
// @route   GET /api/admin/transactions
// @access  Private/Admin
const getTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({})
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    return sendSuccess(res, transactions, 'All transactions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/user/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    if (user.role === 'ADMIN') {
      return sendError(res, 'Cannot delete an administrator account', 400);
    }

    // Delete user's portfolio and transactions
    await Portfolio.findOneAndDelete({ userId: req.params.id });
    await Transaction.deleteMany({ userId: req.params.id });
    await User.findByIdAndDelete(req.params.id);

    return sendSuccess(res, null, 'User and associated data deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get platform analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getPlatformAnalytics = async (req, res, next) => {
  try {
    const userCount = await User.countDocuments({ role: 'USER' });
    const adminCount = await User.countDocuments({ role: 'ADMIN' });
    const stockCount = await Stock.countDocuments({});
    
    // Calculate total transactions and cash volume traded
    const transactions = await Transaction.find({});
    const transactionCount = transactions.length;
    const totalVolumeTraded = transactions.reduce((acc, current) => acc + current.totalAmount, 0);

    // Get distribution of stocks by sector
    const sectorDistribution = await Stock.aggregate([
      {
        $group: {
          _id: '$sector',
          count: { $sum: 1 }
        }
      }
    ]);

    return sendSuccess(res, {
      metrics: {
        users: userCount,
        admins: adminCount,
        stocks: stockCount,
        transactions: transactionCount,
        volume: parseFloat(totalVolumeTraded.toFixed(2))
      },
      sectors: sectorDistribution
    }, 'Analytics generated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getTransactions,
  deleteUser,
  getPlatformAnalytics
};
