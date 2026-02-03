const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transactions');
const User = require('../models/User');
const UpiData = require('../models/Upi');
const WithdrawalRequest = require('../models/WithdrawalRequest');
const { protectUser, protectAdmin } = require('../middlewares/authMiddleware');

// Route to get my wallet balance by the user
router.get('/wallet', protectUser, async (req, res) => {
  const userId = req.user._id;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ walletBalance: user.walletBalance });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Route to submit UPI transaction details for adding money to wallet
router.post('/transactions/add-money', protectUser, async (req, res) => {
  const { transactionId, amount } = req.body;
  const userId = req.user._id;

  if (!userId || !transactionId || !amount) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if the transaction already exists
    const existingTransaction = await Transaction.findOne({ transactionId });
    if (existingTransaction) {
      return res.status(400).json({ error: 'Transaction ID already used' });
    }

    // Create a new transaction in pending status
    const newTransaction = new Transaction({
      userId,
      transactionId,
      amount,
      status: 'pending',
    });

    await newTransaction.save();
    res.json({ message: 'Transaction submitted for verification' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Route to get my transactions
router.get('/transactions/my', protectUser, async (req, res) => {
  const userId = req.user._id;
  try {
    const transactions = await Transaction.find({ userId });
    if (!transactions || transactions.length === 0) {
      return res.status(404).json({ message: 'No transactions found' });
    }
    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions' });
  }
});

// Route to get all pending transactions for admin
router.get('/transactions/pending', protectAdmin, async (req, res) => {
  try {
    const transactions = await Transaction.find({ status: 'pending' });
    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions' });
  }
});

// Route to update transaction and credit wallet after verification
router.put('/transactions/approve', protectAdmin, async (req, res) => {
  const { transactionId } = req.body;

  try {
    // Find the transaction by transactionId
    const transaction = await Transaction.findOne({ transactionId });
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Check if the transaction is already processed
    if (transaction.status !== 'pending') {
      return res.status(400).json({ error: 'Transaction already processed' });
    }

    // Credit the user's wallet
    if (transaction.status === 'pending') {
      const user = await User.findByIdAndUpdate(
        transaction.userId,
        { $inc: { walletBalance: transaction.amount } },
        { new: true },
      );

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
    }

    // Update the transaction status
    transaction.status = 'approved';
    await transaction.save();

    res.json({ message: 'Transaction status updated successfully' });
  } catch (err) {
    console.error('Error updating transaction:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Route to reject a transaction
router.put('/transactions/reject', protectAdmin, async (req, res) => {
  const { transactionId, reason } = req.body;

  try {
    // Find the transaction by transactionId
    const transaction = await Transaction.findOne({ transactionId });
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Check if the transaction is already processed
    if (transaction.status !== 'pending') {
      return res.status(400).json({ error: 'Transaction already processed' });
    }

    // Update the transaction status
    transaction.status = 'rejected';
    // Store reason in some field if schema allows or just log. The Transaction schema doesn't have notes/reason.
    // We can add it if needed, or just status.
    // Assuming no reason field in Transaction model yet, just status.

    await transaction.save();

    res.json({ message: 'Transaction rejected successfully' });
  } catch (err) {
    console.error('Error rejecting transaction:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
