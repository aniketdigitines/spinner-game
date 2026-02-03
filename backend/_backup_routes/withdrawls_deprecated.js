const express = require('express');
const router = express.Router();
const WithdrawalRequest = require('../models/WithdrawalRequest');
const User = require('../models/User');
const { protectUser, protectAdmin } = require('../middlewares/authMiddleware');

// Submit a withdrawal request
router.post('/withdrawals', protectUser, async (req, res) => {
  const { amount, paymentMethod, notes } = req.body;
  const userId = req.user._id;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid amount.' });
  }

  try {
    // Check if user has enough balance
    const user = await User.findById(userId);
    if (!user || user.walletBalance < amount) {
      return res.status(400).json({ message: 'Insufficient balance.' });
    }

    // Atomically check and deduct balance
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
    res.status(201).json({ message: 'Withdrawal request submitted.' });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: 'Error processing request.', error: error.message });
  }
});

// Get my withdrawals
router.get('/withdrawals/my', protectUser, async (req, res) => {
  try {
    const requests = await WithdrawalRequest.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching requests.' });
  }
});

// Get all pending withdrawal requests (Admin only)
router.get('/withdrawals/pending', protectAdmin, async (req, res) => {
  try {
    const requests = await WithdrawalRequest.find({
      status: 'Pending',
    }).populate('userId', 'username'); // showing username (phone)
    res.json(requests);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error fetching requests.', error: error.message });
  }
});

// Update withdrawal request status (Approve/Reject) (Admin only)
router.put('/withdrawals/:id', protectAdmin, async (req, res) => {
  const { status, reason } = req.body; // 'Approved' or 'Rejected'
  const { id } = req.params;

  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const request = await WithdrawalRequest.findById(id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.status !== 'Pending') {
      return res.status(400).json({ message: 'Request already processed' });
    }

    request.status = status;
    if (reason)
      request.notes = (request.notes || '') + ' [Admin: ' + reason + ']';

    await request.save();

    // If rejected, refund the user
    if (status === 'Rejected') {
      await User.findByIdAndUpdate(request.userId, {
        $inc: { walletBalance: request.amount },
      });
    }

    res.json({ message: `Withdrawal ${status.toLowerCase()} successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
