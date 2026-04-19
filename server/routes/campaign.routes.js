const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  addPledgeTier,
  getCampaignBackers,
} = require('../controllers/campaign.controller');
const { authMiddleware, isCreator } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const cloudinary = require('../config/cloudinary');
const Campaign = require('../models/Campaign');

// Validation
const campaignValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').isIn(['tech', 'art', 'music', 'film', 'games', 'food', 'community', 'fashion', 'health', 'education']).withMessage('Invalid category'),
  body('goalAmount').isNumeric().withMessage('Goal amount must be a number').custom((v) => v >= 1).withMessage('Goal must be at least $1'),
  body('deadline').isISO8601().withMessage('Deadline must be a valid date').custom((v) => new Date(v) > new Date()).withMessage('Deadline must be in the future'),
];

// Public routes
router.get('/', getCampaigns);
router.get('/:id', getCampaign);
router.get('/:id/backers', getCampaignBackers);

// Protected routes
router.post('/', authMiddleware, isCreator, campaignValidation, createCampaign);
router.put('/:id', authMiddleware, updateCampaign);
router.delete('/:id', authMiddleware, deleteCampaign);
router.post('/:id/tiers', authMiddleware, addPledgeTier);

// Image upload for campaign
router.post(
  '/:id/images',
  authMiddleware,
  upload.array('images', 5),
  async (req, res, next) => {
    try {
      const campaign = await Campaign.findById(req.params.id);
      if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found.' });

      if (campaign.creator.toString() !== req.user.userId.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized.' });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, message: 'No files uploaded.' });
      }

      const uploadPromises = req.files.map(
        (file) =>
          new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: 'crowdfund/campaigns', transformation: [{ width: 1200, height: 630, crop: 'limit' }] },
              (error, result) => {
                if (error) reject(error);
                else resolve(result.secure_url);
              }
            );
            stream.end(file.buffer);
          })
      );

      const imageUrls = await Promise.all(uploadPromises);
      campaign.images.push(...imageUrls);
      await campaign.save();

      res.status(200).json({
        success: true,
        message: 'Images uploaded successfully!',
        data: { images: campaign.images },
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
