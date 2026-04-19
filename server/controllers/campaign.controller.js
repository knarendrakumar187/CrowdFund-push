const { validationResult } = require('express-validator');
const Campaign = require('../models/Campaign');
const PledgeTier = require('../models/PledgeTier');
const Pledge = require('../models/Pledge');

// @desc    Get all campaigns with filters/search/pagination
// @route   GET /api/campaigns
// @access  Public
const getCampaigns = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      status = 'active',
      sort = 'newest',
      featured,
    } = req.query;

    const query = {};

    // Status filter (default: active, admin can see all)
    if (status !== 'all') {
      query.status = status;
    }

    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Featured filter
    if (featured === 'true') {
      query.featured = true;
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      'most-funded': { raisedAmount: -1 },
      'ending-soon': { deadline: 1 },
      popular: { backerCount: -1 },
    };
    const sortQuery = sortOptions[sort] || { createdAt: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [campaigns, total] = await Promise.all([
      Campaign.find(query)
        .populate('creator', 'name avatar')
        .populate('pledgeTiers')
        .sort(sortQuery)
        .skip(skip)
        .limit(parseInt(limit))
        .lean({ virtuals: true }),
      Campaign.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        campaigns,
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

// @desc    Get single campaign by ID or slug
// @route   GET /api/campaigns/:id
// @access  Public
const getCampaign = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Try by ObjectId first, then by slug
    let campaign;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      campaign = await Campaign.findById(id)
        .populate('creator', 'name avatar bio')
        .populate('pledgeTiers');
    } else {
      campaign = await Campaign.findOne({ slug: id })
        .populate('creator', 'name avatar bio')
        .populate('pledgeTiers');
    }

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    res.status(200).json({ success: true, data: { campaign } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a campaign
// @route   POST /api/campaigns
// @access  Private (creator/admin)
const createCampaign = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const { title, description, shortDescription, category, goalAmount, deadline, tags, status, video } = req.body;

    const campaign = await Campaign.create({
      title,
      description,
      shortDescription,
      category,
      goalAmount,
      deadline,
      tags: tags || [],
      status: status || 'draft',
      video: video || '',
      creator: req.user.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Campaign created successfully!',
      data: { campaign },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a campaign
// @route   PUT /api/campaigns/:id
// @access  Private (owner/admin)
const updateCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    // Check ownership
    if (campaign.creator.toString() !== req.user.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this campaign.' });
    }

    const allowedFields = ['title', 'description', 'shortDescription', 'category', 'goalAmount', 'deadline', 'tags', 'status', 'video', 'featured'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updatedCampaign = await Campaign.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('creator', 'name avatar').populate('pledgeTiers');

    res.status(200).json({
      success: true,
      message: 'Campaign updated successfully!',
      data: { campaign: updatedCampaign },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a campaign
// @route   DELETE /api/campaigns/:id
// @access  Private (owner/admin)
const deleteCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    if (campaign.creator.toString() !== req.user.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this campaign.' });
    }

    if (campaign.raisedAmount > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete a campaign that has received pledges. Please cancel the campaign to trigger refunds instead.' 
      });
    }

    // Cascade delete associated pledge tiers and pledges
    await PledgeTier.deleteMany({ campaign: campaign._id });
    await Pledge.deleteMany({ campaign: campaign._id });

    await campaign.deleteOne();

    res.status(200).json({ success: true, message: 'Campaign and associated data deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add pledge tier to campaign
// @route   POST /api/campaigns/:id/tiers
// @access  Private (owner)
const addPledgeTier = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }

    if (campaign.creator.toString() !== req.user.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const tier = await PledgeTier.create({
      ...req.body,
      campaign: campaign._id,
    });

    campaign.pledgeTiers.push(tier._id);
    await campaign.save();

    res.status(201).json({ success: true, message: 'Pledge tier added!', data: { tier } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get campaign backers
// @route   GET /api/campaigns/:id/backers
// @access  Public
const getCampaignBackers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [pledges, total] = await Promise.all([
      Pledge.find({ campaign: req.params.id, status: 'completed' })
        .populate('backer', 'name avatar')
        .populate('tier', 'title')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Pledge.countDocuments({ campaign: req.params.id, status: 'completed' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        backers: pledges.map((p) => ({
          backer: p.anonymous ? { name: 'Anonymous' } : p.backer,
          amount: p.amount,
          tier: p.tier,
          message: p.message,
          date: p.createdAt,
        })),
        pagination: { page: parseInt(page), limit: parseInt(limit), total },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  addPledgeTier,
  getCampaignBackers,
};
