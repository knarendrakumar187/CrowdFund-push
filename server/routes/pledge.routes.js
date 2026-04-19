const express = require('express');
const router = express.Router();
const { createPaymentIntent, stripeWebhook, getMyPledges, confirmPledge, checkPledgeStatus } = require('../controllers/pledge.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

// Stripe webhook - must use raw body (configured in server.js)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Protected routes
router.post('/create-intent', authMiddleware, createPaymentIntent);
router.post('/confirm', authMiddleware, confirmPledge);
router.get('/my-pledges', authMiddleware, getMyPledges);
router.get('/check/:paymentIntentId', authMiddleware, checkPledgeStatus);

module.exports = router;
