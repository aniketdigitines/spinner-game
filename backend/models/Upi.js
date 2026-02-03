const mongoose = require('mongoose');

const upiDataSchema = new mongoose.Schema(
  {
    upiId: {
      type: String,
      required: true,
    },
    upiImage: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const UpiData = mongoose.model('UpiData', upiDataSchema);
module.exports = UpiData;
