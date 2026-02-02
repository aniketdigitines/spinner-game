const express = require('express');
const router = express.Router();
const WithdrawalRequest = require('../models/WithdrawalRequest');
const User = require('../models/User');

// Submit a withdrawal request
router.post('/withdrawals', async (req, res) => {
  const { userId, amount, paymentMethod, notes } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid amount.' });
  }

  try {
    // Atomically check and deduct balance
    const user = await User.findOneAndUpdate(
      { _id: userId, walletBalance: { $gte: amount } },
      { $inc: { walletBalance: -amount } },
      { new: true },
    );

    if (!user) {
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

// Get all pending withdrawal requests
router.get('/withdrawals', async (req, res) => {
  try {
    const requests = await WithdrawalRequest.find({
      status: 'Pending',
    }).populate('userId', 'username');
    res.json(requests);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error fetching requests.', error: error.message });
  }
});

// Update withdrawal request status (Approve/Reject)
router.put('/withdrawals/:id', async (req, res) => {
  const { status } = req.body; // 'Approved' or 'Rejected'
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
