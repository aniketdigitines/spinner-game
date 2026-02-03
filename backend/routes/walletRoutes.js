const express = require('express');
const {
  getWalletBalance,
  depositRequest,
  getUserTransactions,
  requestWithdrawal,
  getUserWithdrawals,
  getUpiDetails,
} = require('../controllers/walletController');
const { protectUser } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/balance', protectUser, getWalletBalance);

// UPI Read for Users
router.get('/upi', protectUser, getUpiDetails);

// Deposits
router.post('/deposit', protectUser, depositRequest);
router.get('/transactions', protectUser, getUserTransactions);

// Withdrawals
router.post('/withdraw', protectUser, requestWithdrawal);
router.get('/withdrawals', protectUser, getUserWithdrawals);

module.exports = router;
