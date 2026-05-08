const prisma = require('../config/database');
const { generateRoomCode } = require('../utils/roomCode');
const { sendResponse } = require('../utils/response');
const QRCode = require('qrcode');

async function createRoom(req, res, next) {
  try {
    const { quizId } = req.body;
    let code;
    for (let i = 0; i < 5; i++) {
      code = generateRoomCode();
      const exists = await prisma.room.findUnique({ where: { roomCode: code } });
      if (!exists) break;
    }
    const room = await prisma.room.create({ data: { quizId, hostId: req.user.userId, roomCode: code } });
    return sendResponse(res, 201, room, 'Room created');
  } catch (err) {
    return next(err);
  }
}

/**
 * @swagger
 * /api/rooms:
 *   post:
 *     tags: [Rooms]
 *     summary: Create a room for a quiz (organizer)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quizId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Room created
 */

async function getRoomByCode(req, res, next) {
  try {
    const { roomCode } = req.params;
    const room = await prisma.room.findUnique({
      where: { roomCode },
      include: {
        participants: {
          where: { isConnected: true, leftAt: null },
          include: { user: true },
          orderBy: { joinedAt: 'asc' },
        },
        quiz: { include: { creator: true } },
      },
    });
    if (!room) return sendResponse(res, 404, null, 'Not found');
    return sendResponse(res, 200, room, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function getRoomQr(req, res, next) {
  try {
    const { roomCode } = req.params;
    const url = `${req.protocol}://${req.get('host')}/join/${roomCode}`;
    const png = await QRCode.toDataURL(url);
    // return as data URL (frontend can render); for binary PNG more work
    return sendResponse(res, 200, { qr: png }, 'OK');
  } catch (err) {
    return next(err);
  }
}

module.exports = { createRoom, getRoomByCode, getRoomQr };
