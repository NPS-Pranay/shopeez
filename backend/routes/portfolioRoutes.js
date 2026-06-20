const express = require('express');
const router = express.Router();
const { getPortfolio, getPortfolioHistory } = require('../controllers/portfolioController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getPortfolio);
router.get('/history', protect, getPortfolioHistory);

module.exports = router;
