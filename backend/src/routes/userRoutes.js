const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const userController = require('../controllers/userController');

router.get('/stats', protect, userController.getMyStats);
router.post('/presence/ping', protect, userController.presencePing);
router.post('/presence/leave', protect, userController.presenceLeave);
router.get('/history', protect, userController.history);
router.get('/organizer-history', protect, userController.organizerHistory);
router.put('/profile', protect, userController.updateProfile);
router.put('/me/password', protect, userController.changePassword);

module.exports = router;
