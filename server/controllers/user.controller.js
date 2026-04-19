const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Pledge = require('../models/Pledge');
const cloudinary = require('../config/cloudinary');

// @desc    Get public user profile
// @route   GET /api/users/:id/profile
// @access  Public
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Get user's public campaigns
    const campaigns = await Campaign.find({ creator: user._id, status: { $in: ['active', 'funded'] } })
      .select('title slug images raisedAmount goalAmount backerCount deadline status')
      .limit(6)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { user, campaigns },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get creator dashboard stats
// @route   GET /api/users/me/dashboard
// @access  Private
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Get all campaigns by this creator
    const campaigns = await Campaign.find({ creator: userId }).populate('pledgeTiers').sort({ createdAt: -1 });

    // Aggregate stats
    const stats = {
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter((c) => c.status === 'active').length,
      fundedCampaigns: campaigns.filter((c) => c.status === 'funded').length,
      totalRaised: campaigns.reduce((sum, c) => sum + c.raisedAmount, 0),
      totalBackers: campaigns.reduce((sum, c) => sum + c.backerCount, 0),
    };

    // Recent backers across all creator's campaigns
    const campaignIds = campaigns.map((c) => c._id);
    const recentPledges = await Pledge.find({
      campaign: { $in: campaignIds },
      status: 'completed',
    })
      .populate('backer', 'name avatar')
      .populate('campaign', 'title slug')
      .populate('tier', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: { campaigns, stats, recentPledges },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get backer profile (pledges made)
// @route   GET /api/users/me/backer-profile
// @access  Private
const getBackerProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    const pledges = await Pledge.find({ backer: userId, status: 'completed' })
      .populate('campaign', 'title slug images status deadline')
      .populate('tier', 'title reward estimatedDelivery')
      .sort({ createdAt: -1 });

    const totalPledged = pledges.reduce((sum, p) => sum + p.amount, 0);

    res.status(200).json({
      success: true,
      data: {
        user,
        pledges,
        stats: {
          totalPledges: pledges.length,
          totalPledged,
          uniqueCampaigns: new Set(pledges.map((p) => p.campaign?._id?.toString())).size,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, role } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (role && ['backer', 'creator'].includes(role)) updates.role = role;

    const user = await User.findByIdAndUpdate(req.user.userId, updates, { new: true, runValidators: true });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update avatar
// @route   PUT /api/users/me/avatar
// @access  Private
const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'crowdfund/avatars', transformation: [{ width: 200, height: 200, crop: 'fill' }] },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    const user = await User.findByIdAndUpdate(req.user.userId, { avatar: result.secure_url }, { new: true });

    res.status(200).json({
      success: true,
      message: 'Avatar updated!',
      data: { avatar: user.avatar },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // In a real app we would want to reassign or delete campaigns owned by user
    // For now we just delete the user document
    await user.deleteOne();
    
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, getDashboard, getBackerProfile, updateProfile, updateAvatar, getAllUsers, deleteUser };
