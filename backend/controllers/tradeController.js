const User = require('../models/User');
const Stock = require('../models/Stock');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

// @desc    Buy a stock
// @route   POST /api/trade/buy
// @access  Private
const buyStock = async (req, res, next) => {
  try {
    const { stockId, quantity } = req.body;

    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      return sendError(res, 'Quantity must be a positive number', 400);
    }

    const stock = await Stock.findById(stockId);
    if (!stock) {
      return sendError(res, 'Stock not found', 404);
    }

    const user = await User.findById(req.user._id);
    const totalCost = qty * stock.currentPrice;

    if (user.walletBalance < totalCost) {
      return sendError(
        res,
        `Insufficient funds. Required: $${totalCost.toFixed(2)}, Available: $${user.walletBalance.toFixed(2)}`,
        400
      );
    }

    // Deduct from wallet balance
    user.walletBalance = parseFloat((user.walletBalance - totalCost).toFixed(2));
    await user.save();

    // Update Portfolio
    let portfolio = await Portfolio.findOne({ userId: user._id });
    if (!portfolio) {
      portfolio = await Portfolio.create({
        userId: user._id,
        holdings: [],
        totalInvestment: 0,
        currentValue: 0,
        profitLoss: 0
      });
    }

    const holdingIndex = portfolio.holdings.findIndex(
      (h) => h.stockId.toString() === stockId.toString()
    );

    if (holdingIndex >= 0) {
      const existingHolding = portfolio.holdings[holdingIndex];
      const newQuantity = existingHolding.quantity + qty;
      const totalCostBasis = (existingHolding.quantity * existingHolding.averagePrice) + totalCost;
      const newAveragePrice = totalCostBasis / newQuantity;

      portfolio.holdings[holdingIndex].quantity = newQuantity;
      portfolio.holdings[holdingIndex].averagePrice = parseFloat(newAveragePrice.toFixed(4));
    } else {
      portfolio.holdings.push({
        stockId: stock._id,
        symbol: stock.symbol,
        quantity: qty,
        averagePrice: stock.currentPrice
      });
    }

    // Save Portfolio updates (the getPortfolio function handles full recalculations on GET,
    // but we update it here too for consistency)
    let totalInvestment = 0;
    let currentValue = 0;
    for (let h of portfolio.holdings) {
      const s = h.stockId.toString() === stockId.toString() ? stock : await Stock.findById(h.stockId);
      if (s) {
        totalInvestment += h.quantity * h.averagePrice;
        currentValue += h.quantity * s.currentPrice;
      }
    }
    portfolio.totalInvestment = parseFloat(totalInvestment.toFixed(2));
    portfolio.currentValue = parseFloat(currentValue.toFixed(2));
    portfolio.profitLoss = parseFloat((currentValue - totalInvestment).toFixed(2));
    await portfolio.save();

    // Create Transaction Log
    const transaction = await Transaction.create({
      userId: user._id,
      stockId: stock._id,
      symbol: stock.symbol,
      transactionType: 'BUY',
      quantity: qty,
      purchasePrice: stock.currentPrice,
      totalAmount: totalCost
    });

    return sendSuccess(
      res,
      {
        transaction,
        walletBalance: user.walletBalance,
        portfolio
      },
      `Successfully purchased ${qty} shares of ${stock.symbol}`
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Sell a stock
// @route   POST /api/trade/sell
// @access  Private
const sellStock = async (req, res, next) => {
  try {
    const { stockId, quantity } = req.body;

    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      return sendError(res, 'Quantity must be a positive number', 400);
    }

    const stock = await Stock.findById(stockId);
    if (!stock) {
      return sendError(res, 'Stock not found', 404);
    }

    const portfolio = await Portfolio.findOne({ userId: req.user._id });
    if (!portfolio) {
      return sendError(res, 'Portfolio not found. You do not hold this stock.', 400);
    }

    const holdingIndex = portfolio.holdings.findIndex(
      (h) => h.stockId.toString() === stockId.toString()
    );

    if (holdingIndex < 0) {
      return sendError(res, `You do not own any shares of ${stock.symbol}`, 400);
    }

    const holding = portfolio.holdings[holdingIndex];
    if (holding.quantity < qty) {
      return sendError(
        res,
        `Insufficient shares. You own ${holding.quantity} shares, but tried to sell ${qty}`,
        400
      );
    }

    // Process sale
    const totalEarnings = qty * stock.currentPrice;
    
    // Add to user balance
    const user = await User.findById(req.user._id);
    user.walletBalance = parseFloat((user.walletBalance + totalEarnings).toFixed(2));
    await user.save();

    // Update holdings
    if (holding.quantity === qty) {
      // Remove holding if all shares sold
      portfolio.holdings.splice(holdingIndex, 1);
    } else {
      // Deduct quantity, average cost basis stays the same
      portfolio.holdings[holdingIndex].quantity -= qty;
    }

    // Recompute portfolio totals
    let totalInvestment = 0;
    let currentValue = 0;
    for (let h of portfolio.holdings) {
      const s = h.stockId.toString() === stockId.toString() ? stock : await Stock.findById(h.stockId);
      if (s) {
        totalInvestment += h.quantity * h.averagePrice;
        currentValue += h.quantity * s.currentPrice;
      }
    }
    portfolio.totalInvestment = parseFloat(totalInvestment.toFixed(2));
    portfolio.currentValue = parseFloat(currentValue.toFixed(2));
    portfolio.profitLoss = parseFloat((currentValue - totalInvestment).toFixed(2));
    await portfolio.save();

    // Create Transaction Log
    const transaction = await Transaction.create({
      userId: user._id,
      stockId: stock._id,
      symbol: stock.symbol,
      transactionType: 'SELL',
      quantity: qty,
      purchasePrice: stock.currentPrice,
      totalAmount: totalEarnings
    });

    return sendSuccess(
      res,
      {
        transaction,
        walletBalance: user.walletBalance,
        portfolio
      },
      `Successfully sold ${qty} shares of ${stock.symbol}`
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  buyStock,
  sellStock
};
