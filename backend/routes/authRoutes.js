const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, topupWallet } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.post('/topup', protect, topupWallet);


module.exports = router;
