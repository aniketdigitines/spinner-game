const Transaction = require('../models/Transaction');
const WithdrawalRequest = require('../models/WithdrawalRequest');
const User = require('../models/User');
const Upi = require('../models/Upi');

/**
 * @desc    Get current wallet balance
 * @route   GET /api/wallet/balance
 * @access  Private
 */
exports.getWalletBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ walletBalance: user.walletBalance });
  } catch (err) {
    console.error('Get Wallet Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Submit a deposit request (Add Money via UPI)
 * @route   POST /api/wallet/deposit
 * @access  Private
 */
exports.depositRequest = async (req, res) => {
  const { transactionId, amount } = req.body;
  const userId = req.user._id;

  if (!transactionId || !amount) {
    return res
      .status(400)
      .json({ message: 'Transaction ID and Amount are required' });
  }

  try {
    const existingTransaction = await Transaction.findOne({ transactionId });
    if (existingTransaction) {
      return res.status(400).json({ message: 'Transaction ID already used' });
    }

    const newTransaction = new Transaction({
      userId,
      transactionId,
      amount,
      status: 'pending',
    });

    await newTransaction.save();
    res
      .status(201)
      .json({
        message:
          'Deposit request submitted successfully. Waiting for admin approval.',
      });
  } catch (err) {
    console.error('Deposit Request Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get user's transactions (Deposits)
 * @route   GET /api/wallet/transactions
 * @access  Private
 */
exports.getUserTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({
      date: -1,
    });
    res.json(transactions);
  } catch (err) {
    console.error('Get Transactions Error:', err);
    res.status(500).json({ message: 'Error fetching transactions' });
  }
};

/**
 * @desc    Request a withdrawal
 * @route   POST /api/wallet/withdraw
 * @access  Private
 */
exports.requestWithdrawal = async (req, res) => {
  const { amount, paymentMethod, notes } = req.body;
  const userId = req.user._id;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid amount.' });
  }

  try {
    // Check balance first (optimization before db write lock)
    const userPeek = await User.findById(userId);
    if (!userPeek || userPeek.walletBalance < amount) {
      return res.status(400).json({ message: 'Insufficient balance.' });
    }

    // Atomically deduct balance
    const updatedUser = await User.findOneAndUpdate(
      { _id: userId, walletBalance: { $gte: amount } },
      { $inc: { walletBalance: -amount } },
      { new: true },
    );

    if (!updatedUser) {
      return res
        .status(400)
        .json({ message: 'Insufficient balance or user not found.' });
    }

    const request = new WithdrawalRequest({
      userId,
      amount,
      paymentMethod,
      notes,
      status: 'Pending',
    });

    await request.save();
    res
      .status(201)
      .json({ message: 'Withdrawal request submitted successfully.', request });
  } catch (error) {
    console.error('Withdrawal Request Error:', error);
    res.status(500).json({ message: 'Error processing withdrawal request.' });
  }
};

/**
 * @desc    Get user's withdrawal history
 * @route   GET /api/wallet/withdrawals
 * @access  Private
 */
exports.getUserWithdrawals = async (req, res) => {
  try {
    const requests = await WithdrawalRequest.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Get Withdrawals Error:', error);
    res.status(500).json({ message: 'Error fetching withdrawal history.' });
  }
};

/**
 * @desc    Get Admin UPI Details for Deposit
 * @route   GET /api/wallet/upi
 * @access  Private
 */
exports.getUpiDetails = async (req, res) => {
  try {
    const upi = await Upi.findOne();
    if (!upi) {
      return res.status(404).json({ message: 'UPI data not found' });
    }
    res.json(upi);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
