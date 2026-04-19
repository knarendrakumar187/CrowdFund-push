const mongoose = require('mongoose');
const slugify = require('slug');

const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Campaign title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    shortDescription: {
      type: String,
      maxlength: [200, 'Short description cannot exceed 200 characters'],
      default: '',
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['tech', 'art', 'music', 'film', 'games', 'food', 'community', 'fashion', 'health', 'education'],
      required: [true, 'Category is required'],
    },
    goalAmount: {
      type: Number,
      required: [true, 'Goal amount is required'],
      min: [1, 'Goal amount must be at least $1'],
    },
    raisedAmount: {
      type: Number,
      default: 0,
    },
    backerCount: {
      type: Number,
      default: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    images: [
      {
        type: String,
      },
    ],
    video: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'funded', 'failed'],
      default: 'draft',
    },
    pledgeTiers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PledgeTier',
      },
    ],
    tags: [String],
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Auto-generate slug before saving
campaignSchema.pre('save', async function (next) {
  if (this.isModified('title') || this.isNew) {
    let baseSlug = slugify(this.title, { lower: true });
    let slug = baseSlug;
    let count = 1;
    // Ensure uniqueness
    while (await mongoose.model('Campaign').findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${count++}`;
    }
    this.slug = slug;
  }
  next();
});

// Indexes for performance
campaignSchema.index({ status: 1 });
campaignSchema.index({ category: 1 });
campaignSchema.index({ deadline: 1 });
campaignSchema.index({ raisedAmount: -1 });
campaignSchema.index({ createdAt: -1 });
campaignSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for funding percentage
campaignSchema.virtual('fundingPercentage').get(function () {
  if (this.goalAmount === 0) return 0;
  return Math.min(Math.round((this.raisedAmount / this.goalAmount) * 100), 100);
});

// Virtual for days left
campaignSchema.virtual('daysLeft').get(function () {
  const now = new Date();
  const diff = this.deadline - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
});

campaignSchema.set('toJSON', { virtuals: true });
campaignSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Campaign', campaignSchema);
