const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Bid = require('../models/Bid');
const { protectUser } = require('../middlewares/authMiddleware');
const { getSpinnerState } = require('../services/gameService');

// Place a bid
router.post('/', protectUser, async (req, res) => {
  const { betType, betValue, betAmount } = req.body;
  const userId = req.user._id;

  // Check if betting is allowed (spinner timer > 5 seconds, for example, or !isBreakTime)
  const spinnerState = getSpinnerState();
  if (spinnerState.isBreakTime || spinnerState.timer < 5) {
    // Stop bets 5 seconds before spin
    return res.status(400).json({ msg: 'Betting is closed for this round' });
  }

  if (!betAmount || betAmount <= 0) {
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
      return res.status(400).json({ msg: 'Insufficient funds' });
    }

    // Create a new bid
    const bid = new Bid({
      userId,
      betType,
      spinnerId: spinnerState.spinnerId, // Use current spinner ID from service
      betValue,
      betAmount,
    });
    await bid.save();

    res.json(bid);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Cancel a bid
router.delete('/:id', protectUser, async (req, res) => {
  try {
    const bid = await Bid.findOne({ _id: req.params.id, userId: req.user._id });

    if (!bid) return res.status(404).json({ msg: 'Bid not found' });

    const spinnerState = getSpinnerState();
    if (
      bid.spinnerId !== spinnerState.spinnerId ||
      spinnerState.isBreakTime ||
      spinnerState.timer < 5
    ) {
      return res.status(400).json({ msg: 'Cannot cancel bid now' });
    }

    // Delete bid
    await Bid.deleteOne({ _id: req.params.id });

    // Refund the amount to wallet
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { walletBalance: bid.betAmount },
    });

    res.json({ msg: 'Bid cancelled and amount refunded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get all bids for a user
router.get('/my-bids', protectUser, async (req, res) => {
  try {
    const bids = await Bid.find({ userId: req.user._id })
      .sort({
        date: -1,
      })
      .limit(50);
    res.json(bids);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
