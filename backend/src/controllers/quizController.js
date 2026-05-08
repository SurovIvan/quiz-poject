const prisma = require('../config/database');
const { sendResponse } = require('../utils/response');

/**
 * @swagger
 * /api/quizzes:
 *   post:
 *     tags: [Quizzes]
 *     summary: Создать квиз (organizer)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               timeLimitPerQuestion:
 *                 type: integer
 */
async function createQuiz(req, res, next) {
  try {
    const { title, description, category, timeLimitPerQuestion } = req.body;
    const quiz = await prisma.quiz.create({ data: { title, description, category, timeLimitPerQuestion, creatorId: req.user.userId } });
    return sendResponse(res, 201, quiz, 'Quiz created');
  } catch (err) {
    return next(err);
  }
}

async function getMyQuizzes(req, res, next) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const quizzes = await prisma.quiz.findMany({
      where: { creatorId: req.user.userId, archivedAt: null },
      include: {
        rooms: { orderBy: { createdAt: 'desc' }, take: 1 },
        _count: { select: { questions: true, rooms: true } },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
    return sendResponse(res, 200, quizzes, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function getPublicQuizzes(req, res, next) {
  try {
    const quizzes = await prisma.quiz.findMany({
      where: { isPublished: true, archivedAt: null },
      include: { rooms: { orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    });
    return sendResponse(res, 200, quizzes, 'OK');
  } catch (err) {
    return next(err);
  }
}
async function getQuizById(req, res, next) {
  try {
    const quizId = parseInt(req.params.quizId, 10);
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: { include: { answerOptions: true } },
        rooms: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (!quiz) return sendResponse(res, 404, null, 'Not found');
    return sendResponse(res, 200, quiz, 'OK');
  } catch (err) {
    return next(err);
  }
}

async function updateQuiz(req, res, next) {
  try {
    const quizId = parseInt(req.params.quizId, 10);
    const data = req.body;
    const quiz = await prisma.quiz.update({ where: { id: quizId }, data });
    return sendResponse(res, 200, quiz, 'Updated');
  } catch (err) {
    return next(err);
  }
}

async function deleteQuiz(req, res, next) {
  try {
    const quizId = parseInt(req.params.quizId, 10);
    const [questions, rooms, sessions, quizResultsCount] = await Promise.all([
      prisma.question.findMany({ where: { quizId }, select: { id: true } }),
      prisma.room.findMany({ where: { quizId }, select: { id: true } }),
      prisma.quizSession.findMany({ where: { quizId }, select: { id: true } }),
      prisma.quizResult.count({ where: { quizId } }),
    ]);

    const hasHistory = rooms.length > 0 || sessions.length > 0 || quizResultsCount > 0;

    if (hasHistory) {
      const quiz = await prisma.quiz.update({
        where: { id: quizId },
        data: { archivedAt: new Date(), isPublished: false },
      });
      return sendResponse(res, 200, quiz, 'Quiz archived');
    }

    const questionIds = questions.map((question) => question.id);
    const roomIds = rooms.map((room) => room.id);
    const sessionIds = sessions.map((session) => session.id);

    await prisma.$transaction([
      prisma.room.updateMany({ where: { quizId }, data: { currentSessionId: null } }),
      questionIds.length > 0 ? prisma.answer.deleteMany({ where: { questionId: { in: questionIds } } }) : prisma.answer.deleteMany({ where: { questionId: -1 } }),
      questionIds.length > 0 ? prisma.answerOption.deleteMany({ where: { questionId: { in: questionIds } } }) : prisma.answerOption.deleteMany({ where: { questionId: -1 } }),
      questionIds.length > 0 ? prisma.question.deleteMany({ where: { quizId } }) : prisma.question.deleteMany({ where: { quizId: -1 } }),
      roomIds.length > 0 ? prisma.participant.deleteMany({ where: { roomId: { in: roomIds } } }) : prisma.participant.deleteMany({ where: { roomId: -1 } }),
      prisma.quizResult.deleteMany({ where: { quizId } }),
      sessionIds.length > 0 ? prisma.quizSession.deleteMany({ where: { quizId } }) : prisma.quizSession.deleteMany({ where: { quizId: -1 } }),
      roomIds.length > 0 ? prisma.room.deleteMany({ where: { quizId } }) : prisma.room.deleteMany({ where: { quizId: -1 } }),
      prisma.quiz.delete({ where: { id: quizId } }),
    ]);
    return sendResponse(res, 200, null, 'Deleted');
  } catch (err) {
    return next(err);
  }
}

async function publishQuiz(req, res, next) {
  try {
    const quizId = parseInt(req.params.quizId, 10);
    const quiz = await prisma.quiz.update({ where: { id: quizId }, data: { isPublished: true } });
    return sendResponse(res, 200, quiz, 'Published');
  } catch (err) {
    return next(err);
  }
}

async function unpublishQuiz(req, res, next) {
  try {
    const quizId = parseInt(req.params.quizId, 10);
    const quiz = await prisma.quiz.update({ where: { id: quizId }, data: { isPublished: false } });
    return sendResponse(res, 200, quiz, 'Unpublished');
  } catch (err) {
    return next(err);
  }
}

module.exports = { createQuiz, getMyQuizzes, getPublicQuizzes, getQuizById, updateQuiz, deleteQuiz, publishQuiz, unpublishQuiz };

