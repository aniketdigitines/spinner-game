const express = require('express');
const {
  getDashboardStats,
  getPendingDeposits,
  handleDeposit,
  getPendingWithdrawals,
  handleWithdrawal,
  updateUpiDetails,
} = require('../controllers/adminController');
const { protectAdmin } = require('../middlewares/authMiddleware');
const router = express.Router();

// Stats
router.get('/stats', protectAdmin, getDashboardStats);

// Deposits Management
router.get('/deposits/pending', protectAdmin, getPendingDeposits);
router.put('/deposits/:id/status', protectAdmin, handleDeposit);

// Withdrawals Management
router.get('/withdrawals/pending', protectAdmin, getPendingWithdrawals);
router.put('/withdrawals/:id/status', protectAdmin, handleWithdrawal);

// UPI Management
router.post('/upi', protectAdmin, updateUpiDetails);

module.exports = router;
