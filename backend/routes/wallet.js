const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transactions');
const User = require('../models/User');
const UpiData = require('../models/Upi');
const WithdrawalRequest = require('../models/WithdrawalRequest');

// Route to get the wallet balance
router.get('/wallet/:userId', async (req, res) => {
  const { userId } = req.params;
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

// Route to submit UPI transaction details
router.post('/wallet/add-money', async (req, res) => {
  const { userId, transactionId, amount } = req.body;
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

// Route to update transaction and credit wallet after verification
router.put('/wallet/verify-transaction/:transactionId', async (req, res) => {
  const { transactionId } = req.params;
  const { status } = req.body;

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

    // If status is approved, update the user's wallet balance
    if (status === 'approved') {
      const user = await User.findByIdAndUpdate(
        transaction.userId,
        { $inc: { walletBalance: transaction.amount } },
        { new: true },
      );

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      console.log('Wallet updated for user:', transaction.userId);
    }

    // Update the transaction status
    transaction.status = status;
    await transaction.save();

    res.json({ message: 'Transaction status updated successfully' });
  } catch (err) {
    console.error('Error updating transaction:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/transactions/pending', async (req, res) => {
  try {
    const transactions = await Transaction.find({ status: 'pending' });
    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions' });
  }
});

// Get transactions for a specific user
router.get('/transactions/:userId', async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.params.userId });
    res.status(200).json({ transactions });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions' });
  }
});

// Route to get UPI details
router.get('/get-upi', async (req, res) => {
  try {
    // Fetch the first record in the database (assuming only one entry exists)
    const upiData = await UpiData.findOne();

    if (!upiData) {
      return res.status(404).json({ message: 'No UPI data found.' });
    }

    res
      .status(200)
      .json({ message: 'UPI data retrieved successfully.', data: upiData });
  } catch (error) {
    console.error('Error retrieving UPI data:', error);
    res.status(500).json({ error: 'Failed to retrieve UPI data.' });
  }
});

// Route to approve a withdrawal request
router.put('/withdrawals/approve/:id', async (req, res) => {
  const { id } = req.params;
  const { transactionId } = req.body;

  try {
    const request = await WithdrawalRequest.findById(id);
    if (!request) {
      return res.status(404).json({ error: 'Withdrawal request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    const user = await User.findById(request.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.walletBalance < request.amount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Deduct the amount from the user's wallet
    user.walletBalance -= request.amount;
    await user.save();

    // Update the withdrawal request
    request.status = 'Approved';
    request.notes = `Transaction ID: ${transactionId}`;
    await request.save();

    res.json({ message: 'Withdrawal request approved successfully' });
  } catch (err) {
    console.error('Error approving withdrawal request:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Route to deny a withdrawal request
router.put('/withdrawals/deny/:id', async (req, res) => {
  const { id } = req.params;
  const { cancelReason } = req.body;

  try {
    const request = await WithdrawalRequest.findById(id);
    if (!request) {
      return res.status(404).json({ error: 'Withdrawal request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    // Update the withdrawal request
    request.status = 'Denied';
    request.notes = `Reason: ${cancelReason}`;
    await request.save();

    res.json({ message: 'Withdrawal request denied successfully' });
  } catch (err) {
    console.error('Error denying withdrawal request:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Route to get withdrawal requests for a specific user
router.get('/withdrawals/:userId', async (req, res) => {
  const { userId } = req.params;
  const { status } = req.query; // Optional query parameter for status

  try {
    const query = { userId };
    if (status) {
      query.status = status; // Filter by status if provided
    }

    const requests = await WithdrawalRequest.find(query);
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching withdrawal requests' });
  }
});

module.exports = router;
