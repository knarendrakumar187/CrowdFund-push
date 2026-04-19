const mongoose = require('mongoose');

const pledgeTierSchema = new mongoose.Schema(
  {
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Tier title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Tier description is required'],
    },
    minAmount: {
      type: Number,
      required: [true, 'Minimum amount is required'],
      min: [1, 'Minimum amount must be at least $1'],
    },
    reward: {
      type: String,
      required: [true, 'Reward description is required'],
    },
    estimatedDelivery: {
      type: Date,
    },
    limitedQuantity: {
      type: Number,
      default: null, // null = unlimited
    },
    claimedCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PledgeTier', pledgeTierSchema);
