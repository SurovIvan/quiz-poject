const prisma = require('../config/database');
const { sendResponse } = require('../utils/response');

async function presencePing(req, res, next) {
  try {
    // delegate to presenceService (not fully implemented)
    return sendResponse(res, 200, null, 'pong');
  } catch (err) {
    return next(err);
  }
}

async function presenceLeave(req, res, next) {
  try {
    return sendResponse(res, 200, null, 'left');
  } catch (err) {
    return next(err);
  }
}

async function history(req, res, next) {
  try {
    const userId = req.user.userId;
    const results = await prisma.quizResult.findMany({
      where: { userId },
      include: {
        quiz: true,
        session: true,
        room: true,
      },
      orderBy: { completedAt: 'desc' },
    });
    return sendResponse(res, 200, results, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function organizerHistory(req, res, next) {
  try {
    const userId = req.user.userId;
    const quizzes = await prisma.quiz.findMany({
      where: { creatorId: userId },
      include: {
        rooms: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            quizResults: {
              orderBy: [{ position: 'asc' }, { totalScore: 'desc' }],
              include: { user: true, session: true },
            },
          },
        },
        _count: {
          select: { rooms: true, quizResults: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return sendResponse(res, 200, quizzes, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const userId = req.user.userId;
    const data = req.body;
    const user = await prisma.user.update({ where: { id: userId }, data });
    return sendResponse(res, 200, user, 'Updated');
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    if (!currentPassword || !newPassword) {
      return sendResponse(res, 400, null, 'Current and new password required');
    }

    if (newPassword.length < 6) {
      return sendResponse(res, 400, null, 'Password must be at least 6 characters');
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return sendResponse(res, 404, null, 'User not found');
    }
    if (!user.passwordHash) {
      return sendResponse(res, 400, null, 'Password cannot be changed for this account');
    }

    const bcrypt = require('bcryptjs');
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return sendResponse(res, 401, null, 'Current password is incorrect');
    }

    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashedPassword }
    });

    return sendResponse(res, 200, null, 'Password changed successfully');
  } catch (err) {
    return next(err);
  }
}

async function getMyStats(req, res, next) {
  try {
    const userId = req.user.userId;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });

    if (user?.role === 'ORGANIZER') {
      const [quizzesCount, sessionsCount, finishedSessions, uniquePlayers, totalResults] = await Promise.all([
        prisma.quiz.count({ where: { creatorId: userId } }),
        prisma.room.count({ where: { hostId: userId } }),
        prisma.room.count({ where: { hostId: userId, status: 'FINISHED' } }),
        prisma.quizResult.findMany({
          where: { quiz: { creatorId: userId } },
          select: { userId: true },
          distinct: ['userId'],
        }),
        prisma.quizResult.findMany({
          where: { quiz: { creatorId: userId } },
          select: { totalScore: true },
        }),
      ]);

      const averageScore = totalResults.length > 0
        ? Math.round(totalResults.reduce((sum, item) => sum + (item.totalScore || 0), 0) / totalResults.length)
        : 0;

      return sendResponse(res, 200, {
        quizzesCount,
        sessionsCount,
        finishedSessions,
        uniquePlayers: uniquePlayers.length,
        averageScore,
      }, 'OK');
    }

    const [quizIds, sessionsCount, winsCount, results] = await Promise.all([
      prisma.quizResult.findMany({ where: { userId }, select: { quizId: true }, distinct: ['quizId'] }),
      prisma.quizResult.count({ where: { userId } }),
      prisma.quizResult.count({ where: { userId, position: 1 } }),
      prisma.quizResult.findMany({ where: { userId }, select: { totalScore: true } }),
    ]);

    const quizzesCount = quizIds.length;
    const rating = results.reduce((sum, item) => sum + (item.totalScore || 0), 0);

    return sendResponse(res, 200, {
      quizzesCount,
      sessionsCount,
      winsCount,
      rating,
    }, 'OK');
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMyStats, presencePing, presenceLeave, history, organizerHistory, updateProfile, changePassword };
