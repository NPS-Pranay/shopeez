const Portfolio = require('../models/Portfolio');
const Stock = require('../models/Stock');
const Transaction = require('../models/Transaction');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

// @desc    Get user portfolio with real-time valuation updates
// @route   GET /api/portfolio
// @access  Private
const getPortfolio = async (req, res, next) => {
  try {
    let portfolio = await Portfolio.findOne({ userId: req.user._id });

    if (!portfolio) {
      // If portfolio doesn't exist, initialize it
      portfolio = await Portfolio.create({
        userId: req.user._id,
        holdings: [],
        totalInvestment: 0,
        currentValue: 0,
        profitLoss: 0
      });
    }

    // Recalculate real-time portfolio metrics based on current stock prices
    let totalInvestment = 0;
    let currentValue = 0;

    const holdingsWithDetails = [];

    for (let holding of portfolio.holdings) {
      const stock = await Stock.findById(holding.stockId);
      if (stock) {
        const currentStockValue = holding.quantity * stock.currentPrice;
        const totalStockInvestment = holding.quantity * holding.averagePrice;

        totalInvestment += totalStockInvestment;
        currentValue += currentStockValue;

        holdingsWithDetails.push({
          stockId: holding.stockId,
          symbol: holding.symbol,
          companyName: stock.companyName,
          quantity: holding.quantity,
          averagePrice: holding.averagePrice,
          currentPrice: stock.currentPrice,
          totalInvestment: totalStockInvestment,
          currentValue: currentStockValue,
          profitLoss: currentStockValue - totalStockInvestment,
          changePercent: stock.changePercent
        });
      } else {
        // If stock was deleted, we still include it as static
        const totalStockInvestment = holding.quantity * holding.averagePrice;
        totalInvestment += totalStockInvestment;
        currentValue += totalStockInvestment; // assume current price is average price
        
        holdingsWithDetails.push({
          stockId: holding.stockId,
          symbol: holding.symbol,
          companyName: 'Deleted Asset',
          quantity: holding.quantity,
          averagePrice: holding.averagePrice,
          currentPrice: holding.averagePrice,
          totalInvestment: totalStockInvestment,
          currentValue: totalStockInvestment,
          profitLoss: 0,
          changePercent: 0
        });
      }
    }

    const profitLoss = currentValue - totalInvestment;

    // Update the portfolio document
    portfolio.totalInvestment = parseFloat(totalInvestment.toFixed(2));
    portfolio.currentValue = parseFloat(currentValue.toFixed(2));
    portfolio.profitLoss = parseFloat(profitLoss.toFixed(2));
    await portfolio.save();

    return sendSuccess(res, {
      _id: portfolio._id,
      userId: portfolio.userId,
      holdings: holdingsWithDetails,
      totalInvestment: portfolio.totalInvestment,
      currentValue: portfolio.currentValue,
      profitLoss: portfolio.profitLoss
    }, 'Portfolio retrieved and updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get user transaction history
// @route   GET /api/portfolio/history
// @access  Private
const getPortfolioHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type } = req.query;

    const query = { userId: req.user._id };
    if (type && ['BUY', 'SELL'].includes(type.toUpperCase())) {
      query.transactionType = type.toUpperCase();
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await Transaction.countDocuments(query);
    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return sendSuccess(res, {
      transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        totalTransactions: total
      }
    }, 'Transaction history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPortfolio,
  getPortfolioHistory
};
