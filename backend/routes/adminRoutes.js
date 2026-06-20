const express = require('express');
const router = express.Router();
const { getUsers, getTransactions, deleteUser, getPlatformAnalytics } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect);
router.use(admin);

router.get('/users', getUsers);
router.get('/transactions', getTransactions);
router.delete('/user/:id', deleteUser);
router.get('/analytics', getPlatformAnalytics);

module.exports = router;
