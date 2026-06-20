const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema({
  stockId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stock',
    required: true
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [0, 'Quantity cannot be negative'],
    default: 0
  },
  averagePrice: {
    type: Number,
    required: true,
    min: [0, 'Average price cannot be negative'],
    default: 0
  }
}, { _id: false });

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    holdings: [holdingSchema],
    totalInvestment: {
      type: Number,
      required: true,
      default: 0
    },
    currentValue: {
      type: Number,
      required: true,
      default: 0
    },
    profitLoss: {
      type: Number,
      required: true,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
