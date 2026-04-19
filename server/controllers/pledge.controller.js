const stripe = require('../config/stripe');
const Pledge = require('../models/Pledge');
const Campaign = require('../models/Campaign');
const PledgeTier = require('../models/PledgeTier');

// @desc    Create Stripe Payment Intent
// @route   POST /api/pledges/create-intent
// @access  Private
const createPaymentIntent = async (req, res, next) => {
  try {
    const { campaignId, tierId, amount } = req.body;

    if (!campaignId || !amount) {
      return res.status(400).json({ success: false, message: 'Campaign ID and amount are required.' });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    if (campaign.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Campaign is not accepting pledges.' });
    }

    // Validate against tier minimum
    if (tierId) {
      const tier = await PledgeTier.findById(tierId);
      if (tier && amount < tier.minAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum pledge for this tier is $${tier.minAmount}.`,
        });
      }
      // Check limited quantity
      if (tier && tier.limitedQuantity !== null && tier.claimedCount >= tier.limitedQuantity) {
        return res.status(400).json({ success: false, message: 'This reward tier is sold out.' });
      }
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        campaignId: campaignId.toString(),
        userId: req.user.userId.toString(),
        tierId: tierId || '',
        campaignTitle: campaign.title,
      },
    });

    res.status(200).json({
      success: true,
      data: { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe Webhook handler
// @route   POST /api/pledges/webhook
// @access  Public (Stripe only)
const stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const { campaignId, userId, tierId } = paymentIntent.metadata;
      const amount = paymentIntent.amount / 100; // Convert from cents

      // Create pledge record
      const existingPledge = await Pledge.findOne({ stripePaymentIntentId: paymentIntent.id });
      if (!existingPledge) {
        await Pledge.create({
          backer: userId,
          campaign: campaignId,
          tier: tierId || null,
          amount,
          stripePaymentIntentId: paymentIntent.id,
          status: 'completed',
        });

        // Update campaign
        const campaign = await Campaign.findByIdAndUpdate(
          campaignId,
          {
            $inc: { raisedAmount: amount, backerCount: 1 },
          },
          { new: true }
        );

        // Check if campaign is funded
        if (campaign && campaign.raisedAmount >= campaign.goalAmount && campaign.status === 'active') {
          await Campaign.findByIdAndUpdate(campaignId, { status: 'funded' });
        }

        // Update tier claimed count
        if (tierId) {
          await PledgeTier.findByIdAndUpdate(tierId, { $inc: { claimedCount: 1 } });
        }
      }
    } else if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object;
      const { campaignId, userId, tierId } = paymentIntent.metadata;
      const amount = paymentIntent.amount / 100;

      const existingPledge = await Pledge.findOne({ stripePaymentIntentId: paymentIntent.id });
      if (!existingPledge) {
        await Pledge.create({
          backer: userId,
          campaign: campaignId,
          tier: tierId || null,
          amount,
          stripePaymentIntentId: paymentIntent.id,
          status: 'failed',
        });
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed.' });
  }
};

// @desc    Get backer's pledge history
// @route   GET /api/pledges/my-pledges
// @access  Private
const getMyPledges = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [pledges, total] = await Promise.all([
      Pledge.find({ backer: req.user.userId, status: 'completed' })
        .populate('campaign', 'title images slug status raisedAmount goalAmount deadline')
        .populate('tier', 'title reward estimatedDelivery')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Pledge.countDocuments({ backer: req.user.userId, status: 'completed' }),
    ]);

    const totalPledged = pledges.reduce((sum, p) => sum + p.amount, 0);

    res.status(200).json({
      success: true,
      data: {
        pledges,
        totalPledged,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm pledge after successful Stripe payment (client-side confirmation fallback)
// @route   POST /api/pledges/confirm
// @access  Private
const confirmPledge = async (req, res, next) => {
  try {
    const { paymentIntentId, campaignId, tierId, amount, anonymous, message } = req.body;

    if (!paymentIntentId || !campaignId || !amount) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    // Verify with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ success: false, message: 'Payment has not been completed.' });
    }

    // Check for duplicate
    const existing = await Pledge.findOne({ stripePaymentIntentId: paymentIntentId });
    if (existing) {
      return res.status(200).json({ success: true, message: 'Pledge already recorded.', data: { pledge: existing } });
    }

    const pledge = await Pledge.create({
      backer: req.user.userId,
      campaign: campaignId,
      tier: tierId || null,
      amount,
      stripePaymentIntentId: paymentIntentId,
      status: 'completed',
      anonymous: anonymous || false,
      message: message || '',
    });

    // Update campaign stats
    const campaign = await Campaign.findByIdAndUpdate(
      campaignId,
      { $inc: { raisedAmount: amount, backerCount: 1 } },
      { new: true }
    );

    if (campaign && campaign.raisedAmount >= campaign.goalAmount && campaign.status === 'active') {
      await Campaign.findByIdAndUpdate(campaignId, { status: 'funded' });
    }

    if (tierId) {
      await PledgeTier.findByIdAndUpdate(tierId, { $inc: { claimedCount: 1 } });
    }

    res.status(201).json({
      success: true,
      message: 'Pledge confirmed! Thank you for your support!',
      data: { pledge },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check pledge status by Stripe Intent ID
// @route   GET /api/pledges/check/:paymentIntentId
// @access  Private
const checkPledgeStatus = async (req, res, next) => {
  try {
    const pledge = await Pledge.findOne({ stripePaymentIntentId: req.params.paymentIntentId });
    if (!pledge) {
      return res.status(404).json({ success: false, message: 'Pledge not yet registered' });
    }
    
    res.status(200).json({ success: true, data: { status: pledge.status } });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPaymentIntent, stripeWebhook, getMyPledges, confirmPledge, checkPledgeStatus };
