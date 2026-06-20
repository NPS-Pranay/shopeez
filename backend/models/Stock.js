const mongoose = require('mongoose');

const historicalDataSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  price: {
    type: Number,
    required: true
  }
}, { _id: false });

const stockSchema = new mongoose.Schema(
  {
    symbol: {
      type: String,
      required: [true, 'Please add a stock symbol'],
      unique: true,
      trim: true,
      uppercase: true
    },
    companyName: {
      type: String,
      required: [true, 'Please add a company name'],
      trim: true
    },
    currentPrice: {
      type: Number,
      required: [true, 'Please add current price'],
      min: [0, 'Price cannot be negative']
    },
    marketCap: {
      type: Number,
      required: [true, 'Please add market cap']
    },
    sector: {
      type: String,
      required: [true, 'Please add sector'],
      trim: true
    },
    volume: {
      type: Number,
      required: [true, 'Please add trading volume'],
      default: 0
    },
    changePercent: {
      type: Number,
      required: [true, 'Please add change percentage'],
      default: 0
    },
    historicalData: [historicalDataSchema]
  },
  {
    timestamps: true
  }
);

// Indexes for faster lookups and search
stockSchema.index({ sector: 1 });

module.exports = mongoose.model('Stock', stockSchema);
