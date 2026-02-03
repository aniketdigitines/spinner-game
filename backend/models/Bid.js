const mongoose = require('mongoose');

const BidSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  spinnerId: {
    type: String,
    required: true,
  },
  betType: {
    type: String,
    enum: ['number', 'color'],
    required: true,
  },
  betValue: {
    type: String,
    required: true,
  },
  betAmount: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Bid', BidSchema);
