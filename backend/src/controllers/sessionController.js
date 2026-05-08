const prisma = require('../config/database');
const { sendResponse } = require('../utils/response');
const sessionService = require('../services/sessionService');
const { getNamespace } = require('../socket');

async function joinByCode(req, res, next) {
  try {
    const { roomCode } = req.body;
    const room = await prisma.room.findUnique({ where: { roomCode } });
    if (!room) return sendResponse(res, 404, null, 'Room not found');
    const existingParticipant = await prisma.participant.findFirst({
      where: { roomId: room.id, userId: req.user.userId },
      include: { user: true },
      orderBy: { joinedAt: 'desc' },
    });

    if (existingParticipant) {
      const participant = await prisma.participant.update({
        where: { id: existingParticipant.id },
        data: { isConnected: true, leftAt: null },
        include: { user: true },
      });
      return sendResponse(res, 200, participant, 'Joined');
    }

    const participant = await prisma.participant.create({
      data: { roomId: room.id, userId: req.user.userId },
      include: { user: true },
    });
    return sendResponse(res, 200, participant, 'Joined');
  } catch (err) {
    return next(err);
  }
}

/**
 * @swagger
 * /api/rooms/join:
 *   post:
 *     tags: [Sessions]
 *     summary: Join a room by code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roomCode:
 *                 type: string
 */

async function startSession(req, res, next) {
  try {
    const { sessionId } = req.params;
    const room = await sessionService.startQuiz(parseInt(sessionId, 10));
    const currentSession = await prisma.quizSession.create({
      data: {
        roomId: room.id,
        quizId: room.quizId,
        status: 'ACTIVE',
      },
    });

    await prisma.room.update({
      where: { id: room.id },
      data: { currentSessionId: currentSession.id },
    });

    const participantIds = await prisma.participant.findMany({
      where: { roomId: room.id },
      select: { id: true },
    });
    const ids = participantIds.map((participant) => participant.id);
    if (ids.length > 0) {
      await prisma.answer.deleteMany({ where: { participantId: { in: ids } } });
    }
    await prisma.participant.updateMany({
      where: { roomId: room.id },
      data: { score: 0 },
    });

    // emit session started and the first question to the room via sockets
    const nsp = getNamespace();
    if (nsp) {
      // kickoff session runner in background
      const { runSession } = require('../services/sessionService');
      runSession({ ...room, currentSessionId: currentSession.id }, nsp, { sessionId: currentSession.id });
      const leaderboard = await sessionService.getLeaderboardByRoomCode(room.roomCode);
      nsp.to(`room:${room.roomCode}`).emit('leaderboard', { leaderboard });
    }
    return sendResponse(res, 200, { sessionId: currentSession.id }, 'Started');
  } catch (err) {
    return next(err);
  }
}

/**
 * @swagger
 * /api/rooms/{sessionId}/leaderboard:
 *   get:
 *     tags: [Sessions]
 *     summary: Get leaderboard for a room
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: integer
 */

async function leaveSession(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const userId = req.user.userId;
    await prisma.participant.updateMany({ where: { roomId: sessionId, userId }, data: { isConnected: false, leftAt: new Date() } });
    return sendResponse(res, 200, null, 'Left');
  } catch (err) {
    return next(err);
  }
}

async function finishSession(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const room = await prisma.room.findUnique({ where: { id: sessionId } });
    if (!room) return sendResponse(res, 404, null, 'Room not found');
    await prisma.room.update({ where: { id: sessionId }, data: { status: 'FINISHED', currentSessionId: null } });
    await prisma.participant.updateMany({
      where: { roomId: sessionId },
      data: { isConnected: false, leftAt: new Date() },
    });
    if (room.currentSessionId) {
      await prisma.quizSession.update({ where: { id: room.currentSessionId }, data: { status: 'FINISHED', finishedAt: new Date() } });
    }
    return sendResponse(res, 200, null, 'Finished');
  } catch (err) {
    return next(err);
  }
}

async function abortSession(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const room = await prisma.room.findUnique({ where: { id: sessionId } });
    if (!room) return sendResponse(res, 404, null, 'Room not found');
    await prisma.room.update({ where: { id: sessionId }, data: { status: 'ABORTED', currentSessionId: null } });
    await prisma.participant.updateMany({
      where: { roomId: sessionId },
      data: { isConnected: false, leftAt: new Date() },
    });
    if (room.currentSessionId) {
      await prisma.quizSession.update({ where: { id: room.currentSessionId }, data: { status: 'ABORTED', finishedAt: new Date() } });
    }
    return sendResponse(res, 200, null, 'Aborted');
  } catch (err) {
    return next(err);
  }
}

async function participants(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const parts = await prisma.participant.findMany({
      where: { roomId: sessionId },
      distinct: ['userId'],
      orderBy: { joinedAt: 'desc' },
      include: { user: true },
    });
    return sendResponse(res, 200, parts, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function leaderboard(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const room = await prisma.room.findUnique({ where: { id: sessionId } });
    if (!room) return sendResponse(res, 404, null, 'Room not found');

    const parts = await sessionService.getLeaderboardByRoomCode(room.roomCode);
    return sendResponse(res, 200, parts, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function results(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const results = await prisma.quizResult.findMany({
      where: { sessionId },
      include: { user: true, session: true, quiz: true },
      orderBy: [{ position: 'asc' }, { totalScore: 'desc' }],
    });
    return sendResponse(res, 200, results, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function review(req, res, next) {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const userId = req.user.userId;

    const quizSession = await prisma.quizSession.findUnique({
      where: { id: sessionId },
      include: {
        room: { include: { quiz: true } },
        results: {
          include: { user: true, answers: true },
          orderBy: { position: 'asc' }
        }
      }
    });

    if (!quizSession) {
      return sendResponse(res, 404, null, 'Session not found');
    }

    // Check if user is organizer or participant
    const participant = await prisma.participant.findUnique({
      where: { sessionId_userId: { sessionId, userId } }
    });

    const isOrganizer = quizSession.room.quiz.createdBy === userId;
    if (!isOrganizer && !participant) {
      return sendResponse(res, 403, null, 'Access denied');
    }

    return sendResponse(res, 200, quizSession, 'OK');
  } catch (err) {
    return next(err);
  }
}

module.exports = { joinByCode, startSession, leaveSession, finishSession, abortSession, participants, leaderboard, results, review };
