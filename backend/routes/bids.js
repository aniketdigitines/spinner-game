const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Bid = require('../models/Bid');

// Place a bid
router.post('/', async (req, res) => {
  const { userId, betType, betValue, spinnerId, betAmount } = req.body;

  if (!userId || !betAmount || betAmount <= 0) {
    return res.status(400).json({ msg: 'Invalid bid data' });
  }

  try {
    // Atomic check and deduct
    const user = await User.findOneAndUpdate(
      { _id: userId, walletBalance: { $gte: betAmount } },
      { $inc: { walletBalance: -betAmount } },
      { new: true },
    );

    if (!user) {
      // Either user not found or insufficient funds
      const userExists = await User.exists({ _id: userId });
      if (!userExists) return res.status(404).json({ msg: 'User not found' });
      return res.status(400).json({ msg: 'Insufficient funds' });
    }

    // Create a new bid
    const bid = new Bid({ userId, betType, spinnerId, betValue, betAmount });
    await bid.save();

    res.json(bid);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Cancel a bid
router.delete('/:id', async (req, res) => {
  try {
    // Atomically find and delete the bid to prevent double refunds
    const bid = await Bid.findByIdAndDelete(req.params.id);

    if (!bid)
      return res
        .status(404)
        .json({ msg: 'Bid not found or already cancelled' });

    if (bid.date < new Date(Date.now() - 30 * 1000)) {
      // 30 seconds
      return res.status(400).json({ msg: 'Cancellation period expired' });
    }

    // Refund the amount to wallet
    await User.findByIdAndUpdate(bid.userId, {
      $inc: { walletBalance: bid.betAmount },
    });

    res.json({ msg: 'Bid cancelled and amount refunded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get all bids for a user
router.get('/:userId', async (req, res) => {
  try {
    const bids = await Bid.find({ userId: req.params.userId }).sort({
      date: -1,
    });
    res.json(bids);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
