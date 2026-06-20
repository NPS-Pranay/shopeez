const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Stock = require('../models/Stock');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');

dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/stock_trading_system');

const generateHistory = (basePrice, points = 15) => {
  const history = [];
  const now = new Date();
  for (let i = points - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    // Random fluctuation of price within -3% to +3% of previous price
    const change = (Math.random() * 6 - 3) / 100;
    const price = parseFloat((basePrice * (1 + change)).toFixed(2));
    history.push({ date, price });
  }
  return history;
};

const seedData = async () => {
  try {
    // Clear existing collections
    await User.deleteMany({});
    await Stock.deleteMany({});
    await Portfolio.deleteMany({});
    await Transaction.deleteMany({});

    console.log('Collections cleared.');

    // Seed Stocks with detailed data and historical prices
    const initialStocks = [
      {
        symbol: 'AAPL',
        companyName: 'Apple Inc.',
        currentPrice: 178.50,
        marketCap: 2800000000000,
        sector: 'Technology',
        volume: 52000000,
        changePercent: 1.25,
        historicalData: generateHistory(178.50)
      },
      {
        symbol: 'MSFT',
        companyName: 'Microsoft Corp.',
        currentPrice: 320.40,
        marketCap: 2400000000000,
        sector: 'Technology',
        volume: 23000000,
        changePercent: -0.45,
        historicalData: generateHistory(320.40)
      },
      {
        symbol: 'GOOGL',
        companyName: 'Alphabet Inc.',
        currentPrice: 135.20,
        marketCap: 1700000000000,
        sector: 'Technology',
        volume: 28000000,
        changePercent: 2.10,
        historicalData: generateHistory(135.20)
      },
      {
        symbol: 'AMZN',
        companyName: 'Amazon.com Inc.',
        currentPrice: 128.15,
        marketCap: 1300000000000,
        sector: 'Consumer Cyclical',
        volume: 41000000,
        changePercent: -1.15,
        historicalData: generateHistory(128.15)
      },
      {
        symbol: 'TSLA',
        companyName: 'Tesla Inc.',
        currentPrice: 245.50,
        marketCap: 780000000000,
        sector: 'Automotive',
        volume: 85000000,
        changePercent: 3.40,
        historicalData: generateHistory(245.50)
      },
      {
        symbol: 'NVDA',
        companyName: 'NVIDIA Corp.',
        currentPrice: 485.20,
        marketCap: 1200000000000,
        sector: 'Technology',
        volume: 38000000,
        changePercent: 4.60,
        historicalData: generateHistory(485.20)
      },
      {
        symbol: 'NFLX',
        companyName: 'Netflix Inc.',
        currentPrice: 440.10,
        marketCap: 195000000000,
        sector: 'Communication Services',
        volume: 8000000,
        changePercent: -0.80,
        historicalData: generateHistory(440.10)
      },
      {
        symbol: 'JPM',
        companyName: 'JPMorgan Chase & Co.',
        currentPrice: 145.80,
        marketCap: 425000000000,
        sector: 'Financial Services',
        volume: 12000000,
        changePercent: 0.15,
        historicalData: generateHistory(145.80)
      },
      {
        symbol: 'V',
        companyName: 'Visa Inc.',
        currentPrice: 240.25,
        marketCap: 490000000000,
        sector: 'Financial Services',
        volume: 7000000,
        changePercent: 0.30,
        historicalData: generateHistory(240.25)
      },
      {
        symbol: 'DIS',
        companyName: 'The Walt Disney Co.',
        currentPrice: 85.40,
        marketCap: 155000000000,
        sector: 'Communication Services',
        volume: 14000000,
        changePercent: -2.30,
        historicalData: generateHistory(85.40)
      }
    ];

    await Stock.insertMany(initialStocks);
    console.log('Stocks seeded.');

    // Seed Admin User
    const adminUser = await User.create({
      name: 'ShopEZ Admin',
      email: 'admin@shopez.com',
      password: 'adminpassword123',
      role: 'ADMIN',
      walletBalance: 100000.00
    });

    // Seed Normal User
    const normalUser = await User.create({
      name: 'John Doe',
      email: 'john@gmail.com',
      password: 'password123',
      role: 'USER',
      walletBalance: 10000.00
    });

    console.log('Users seeded.');

    // Initialize blank portfolios for both
    await Portfolio.create({
      userId: adminUser._id,
      holdings: [],
      totalInvestment: 0,
      currentValue: 0,
      profitLoss: 0
    });

    await Portfolio.create({
      userId: normalUser._id,
      holdings: [],
      totalInvestment: 0,
      currentValue: 0,
      profitLoss: 0
    });

    console.log('Portfolios initialized.');
    console.log('Database Seeding Completed Successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
};

seedData();
