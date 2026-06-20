const Stock = require('../models/Stock');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

// @desc    Get all stocks (with search, filter, pagination)
// @route   GET /api/stocks
// @access  Public
const getStocks = async (req, res, next) => {
  try {
    const { search, sector, page = 1, limit = 10 } = req.query;

    const query = {};

    // Search filter
    if (search) {
      query.$or = [
        { symbol: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } }
      ];
    }

    // Sector filter
    if (sector) {
      query.sector = sector;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await Stock.countDocuments(query);
    const stocks = await Stock.find(query)
      .sort({ symbol: 1 })
      .skip(skip)
      .limit(limitNum);

    const sectors = await Stock.distinct('sector');

    return sendSuccess(res, {
      stocks,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        totalStocks: total
      },
      sectors
    }, 'Stocks retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock by ID
// @route   GET /api/stocks/:id
// @access  Public
const getStockById = async (req, res, next) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return sendError(res, 'Stock not found', 404);
    }

    return sendSuccess(res, stock, 'Stock retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Create a stock
// @route   POST /api/stocks
// @access  Private/Admin
const createStock = async (req, res, next) => {
  try {
    const { symbol, companyName, currentPrice, marketCap, sector, volume, changePercent } = req.body;

    if (!symbol || !companyName || !currentPrice || !marketCap || !sector) {
      return sendError(res, 'Please fill in all required fields', 400);
    }

    const stockExists = await Stock.findOne({ symbol: symbol.toUpperCase() });
    if (stockExists) {
      return sendError(res, `Stock with symbol ${symbol.toUpperCase()} already exists`, 400);
    }

    // Create price history with initial price
    const historicalData = [
      {
        date: new Date(),
        price: parseFloat(currentPrice)
      }
    ];

    const stock = await Stock.create({
      symbol: symbol.toUpperCase(),
      companyName,
      currentPrice: parseFloat(currentPrice),
      marketCap: parseFloat(marketCap),
      sector,
      volume: volume ? parseInt(volume) : 0,
      changePercent: changePercent ? parseFloat(changePercent) : 0,
      historicalData
    });

    return sendSuccess(res, stock, 'Stock created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a stock
// @route   PUT /api/stocks/:id
// @access  Private/Admin
const updateStock = async (req, res, next) => {
  try {
    const { currentPrice, changePercent, volume, companyName, sector, marketCap } = req.body;

    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return sendError(res, 'Stock not found', 404);
    }

    if (companyName) stock.companyName = companyName;
    if (sector) stock.sector = sector;
    if (marketCap) stock.marketCap = parseFloat(marketCap);
    if (volume !== undefined) stock.volume = parseInt(volume);
    
    // If current price is changing, we append to history
    if (currentPrice !== undefined) {
      const priceNum = parseFloat(currentPrice);
      stock.currentPrice = priceNum;
      
      // Append to historical price data
      stock.historicalData.push({
        date: new Date(),
        price: priceNum
      });

      // Keep historical list to last 50 points to prevent document bloat
      if (stock.historicalData.length > 50) {
        stock.historicalData.shift();
      }
    }

    if (changePercent !== undefined) {
      stock.changePercent = parseFloat(changePercent);
    }

    await stock.save();

    return sendSuccess(res, stock, 'Stock updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a stock
// @route   DELETE /api/stocks/:id
// @access  Private/Admin
const deleteStock = async (req, res, next) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return sendError(res, 'Stock not found', 404);
    }

    await Stock.findByIdAndDelete(req.params.id);

    return sendSuccess(res, null, 'Stock deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStocks,
  getStockById,
  createStock,
  updateStock,
  deleteStock
};
