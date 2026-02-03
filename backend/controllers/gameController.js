const Bid = require('../models/Bid');
const User = require('../models/User');
const { getSpinnerState } = require('../services/gameService');

/**
 * @desc    Place a bid on the spinner
 * @route   POST /api/game/bids
 * @access  Private
 */
exports.placeBid = async (req, res) => {
  const { betType, betValue, betAmount } = req.body;
  const userId = req.user._id;

  // 1. Validate game state
  const spinnerState = getSpinnerState();
  if (spinnerState.isBreakTime || spinnerState.timer < 5) {
    return res
      .status(400)
      .json({ message: 'Betting is closed for this round' });
  }

  // 2. Validate input
  if (!betAmount || betAmount <= 0) {
    return res.status(400).json({ message: 'Invalid bet amount' });
  }
  if (!['number', 'color'].includes(betType)) {
    return res.status(400).json({ message: 'Invalid bet type' });
  }

  try {
    // 2.5 Check if user already placed a bid for this round
    const existingBid = await Bid.findOne({
      userId,
      spinnerId: spinnerState.spinnerId,
    });

    if (existingBid) {
      return res
        .status(400)
        .json({ message: 'You can only place one bet per round' });
    }

    // 3. Deduct balance Atomically
    const user = await User.findOneAndUpdate(
      { _id: userId, walletBalance: { $gte: betAmount } },
      { $inc: { walletBalance: -betAmount } },
      { new: true },
    );

    if (!user) {
      return res.status(400).json({ message: 'Insufficient funds' });
    }

    // 4. Create Bid
    const bid = new Bid({
      userId,
      betType,
      spinnerId: spinnerState.spinnerId, // Use current spinner ID from service
      betValue,
      betAmount,
    });
    await bid.save();

    res.status(201).json(bid);
  } catch (err) {
    console.error('Place Bid Error:', err);
    res.status(500).json({ message: 'Server error while placing bid' });
  }
};

/**
 * @desc    Cancel a bid
 * @route   DELETE /api/game/bids/:id
 * @access  Private
 */
exports.cancelBid = async (req, res) => {
  try {
    const bid = await Bid.findOne({ _id: req.params.id, userId: req.user._id });

    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    const spinnerState = getSpinnerState();

    // Can only cancel within the same round and enough time left
    if (bid.spinnerId !== spinnerState.spinnerId) {
      return res
        .status(400)
        .json({ message: 'Cannot cancel bid from previous rounds' });
    }
    if (spinnerState.isBreakTime || spinnerState.timer < 5) {
      return res.status(400).json({ message: 'Too late to cancel bid' });
    }

    // Delete bid
    await Bid.deleteOne({ _id: req.params.id });

    // Refund the amount to wallet
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { walletBalance: bid.betAmount },
    });

    res.json({ message: 'Bid cancelled and amount refunded' });
  } catch (err) {
    console.error('Cancel Bid Error:', err);
    res.status(500).json({ message: 'Server error while cancelling bid' });
  }
};

/**
 * @desc    Get user's bid history
 * @route   GET /api/game/bids/my
 * @access  Private
 */
exports.getUserBids = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const bids = await Bid.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(limit);
    res.json(bids);
  } catch (err) {
    console.error('Get User Bids Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
