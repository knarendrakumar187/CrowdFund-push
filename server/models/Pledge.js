const mongoose = require('mongoose');

const pledgeSchema = new mongoose.Schema(
  {
    backer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    tier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PledgeTier',
      default: null,
    },
    amount: {
      type: Number,
      required: [true, 'Pledge amount is required'],
      min: [1, 'Pledge amount must be at least $1'],
    },
    stripePaymentIntentId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'refunded', 'failed'],
      default: 'pending',
    },
    anonymous: {
      type: Boolean,
      default: false,
    },
    message: {
      type: String,
      maxlength: [300, 'Message cannot exceed 300 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Indexes
pledgeSchema.index({ backer: 1 });
pledgeSchema.index({ campaign: 1 });
pledgeSchema.index({ stripePaymentIntentId: 1 });
pledgeSchema.index({ status: 1 });

module.exports = mongoose.model('Pledge', pledgeSchema);
