const express = require('express');
const router = express.Router();
const { getProfile, getDashboard, getBackerProfile, updateProfile, updateAvatar, getAllUsers, deleteUser } = require('../controllers/user.controller');
const { authMiddleware, isAdmin } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// Public
router.get('/:id/profile', getProfile);

// Admin
router.get('/', authMiddleware, isAdmin, getAllUsers);
router.delete('/:id', authMiddleware, isAdmin, deleteUser);

// Private
router.get('/me/dashboard', authMiddleware, getDashboard);
router.get('/me/backer-profile', authMiddleware, getBackerProfile);
router.put('/me', authMiddleware, updateProfile);
router.put('/me/avatar', authMiddleware, upload.single('avatar'), updateAvatar);

module.exports = router;
