const express = require('express');
const router = express.Router();
const { protect, organizerOnly } = require('../middleware/auth');
const sessionController = require('../controllers/sessionController');

router.post('/join', protect, sessionController.joinByCode);
router.post('/:sessionId/join-by-id', protect, sessionController.joinByCode);
router.post('/:sessionId/leave', protect, sessionController.leaveSession);
router.post('/:sessionId/quit', protect, organizerOnly, sessionController.leaveSession);
router.post('/:sessionId/start', protect, organizerOnly, sessionController.startSession);
router.post('/:sessionId/finish', protect, organizerOnly, sessionController.finishSession);
router.post('/:sessionId/abort', protect, organizerOnly, sessionController.abortSession);
router.get('/:sessionId/participants', protect, sessionController.participants);
router.get('/:sessionId/leaderboard', protect, sessionController.leaderboard);
router.get('/:sessionId/results', protect, sessionController.results);
router.get('/:sessionId/review', protect, sessionController.review);

module.exports = router;
