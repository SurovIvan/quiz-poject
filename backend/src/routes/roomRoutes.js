const express = require('express');
const router = express.Router();
const { protect, organizerOnly } = require('../middleware/auth');
const roomController = require('../controllers/roomController');

router.post('/', protect, organizerOnly, roomController.createRoom);
router.get('/:roomCode', roomController.getRoomByCode);
router.get('/:roomCode/qr', roomController.getRoomQr);

module.exports = router;
