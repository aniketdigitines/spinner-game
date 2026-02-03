const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transactions');
const WithdrawalRequest = require('../models/WithdrawalRequest');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.get('/admin/stats', protectAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const pendingWithdrawals = await WithdrawalRequest.countDocuments({
      status: 'Pending',
    });
    const pendingDeposits = await Transaction.countDocuments({
      status: 'pending',
    });

    // Calculate total wallet balance (Liability)
    const users = await User.find({}, 'walletBalance');
    const totalWalletBalance = users.reduce(
      (acc, user) => acc + (user.walletBalance || 0),
      0,
    );

    res.json({
      totalUsers,
      pendingWithdrawals,
      pendingDeposits,
      totalWalletBalance,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
