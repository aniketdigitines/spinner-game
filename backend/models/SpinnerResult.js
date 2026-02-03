// models/SpinnerResult.js
const mongoose = require('mongoose');

const SpinnerResultSchema = new mongoose.Schema({
  spinnerId: {
    type: String,
    required: true,
  },
  winner: {
    type: Number,
    required: true,
  },
  winningColor: { type: String },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SpinnerResult', SpinnerResultSchema);
