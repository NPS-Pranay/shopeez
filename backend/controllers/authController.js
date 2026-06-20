const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'shopez_stocks_super_secret_jwt_key_12345', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 'Please enter all fields', 400);
    }

    if (password.length < 6) {
      return sendError(res, 'Password must be at least 6 characters long', 400);
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return sendError(res, 'User already exists', 400);
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: 'USER', // Default role is USER
      walletBalance: 10000.00 // Default starting balance
    });

    if (user) {
      // Initialize an empty Portfolio for the user
      await Portfolio.create({
        userId: user._id,
        holdings: [],
        totalInvestment: 0,
        currentValue: 0,
        profitLoss: 0
      });

      return sendSuccess(res, {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletBalance: user.walletBalance,
        token: generateToken(user._id)
      }, 'User registered successfully', 201);
    } else {
      return sendError(res, 'Invalid user data received', 400);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Please provide email and password', 400);
    }

    // Check for user
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      return sendSuccess(res, {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletBalance: user.walletBalance,
        token: generateToken(user._id)
      }, 'Login successful');
    } else {
      return sendError(res, 'Invalid email or password', 401);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      return sendSuccess(res, {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletBalance: user.walletBalance,
        createdAt: user.createdAt
      }, 'Profile retrieved successfully');
    } else {
      return sendError(res, 'User not found', 404);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Topup user wallet balance
// @route   POST /api/auth/topup
// @access  Private
const topupWallet = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      return sendError(res, 'Invalid topup amount', 400);
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    user.walletBalance = parseFloat((user.walletBalance + amt).toFixed(2));
    await user.save();

    return sendSuccess(
      res,
      { walletBalance: user.walletBalance },
      `Successfully added $${amt.toFixed(2)} to your wallet balance`
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  topupWallet
};

