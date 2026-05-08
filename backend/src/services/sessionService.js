const prisma = require('../config/database');
const { generateRoomCode } = require('../utils/roomCode');
// Single-instance session persistence uses DB fields on Room (currentQuestionIndex, questionStartTime)
// No external redis dependency in this variant.

// Simple scoring: if answerOption.isCorrect -> +100 points, else +0. You can tune.
const CORRECT_POINTS = 100;

async function createRoom(quizId, hostId) {
  let code;
  for (let i = 0; i < 5; i++) {
    code = generateRoomCode();
    const exists = await prisma.room.findUnique({ where: { roomCode: code } });
    if (!exists) break;
  }
  return prisma.room.create({ data: { quizId, hostId, roomCode: code } });
}

async function startQuiz(sessionId) {
  return prisma.room.update({ where: { id: sessionId }, data: { status: 'ACTIVE', currentQuestionIndex: 0, questionStartTime: new Date() } });
}

async function processAnswer(participantId, questionId, answerOptionId) {
  // create or update answer record
  const existing = await prisma.answer.findFirst({ where: { participantId, questionId } });
  const option = await prisma.answerOption.findUnique({ where: { id: answerOptionId } });
  const isCorrect = !!(option && option.isCorrect);

  if (existing) {
    return existing;
  }

  const ans = await prisma.answer.create({ data: { participantId, questionId, answerOptionId, isCorrect, answeredAt: new Date(), timeTakenMs: 0 } });
  if (isCorrect) {
    await prisma.participant.update({ where: { id: participantId }, data: { score: { increment: CORRECT_POINTS } } });
  }
  return ans;
}

async function getParticipantByUserAndSocket(userId) {
  // find most recent connected participant for this user
  const p = await prisma.participant.findFirst({ where: { userId }, orderBy: { joinedAt: 'desc' } });
  return p;
}

async function getLeaderboardByRoomCode(roomCode) {
  const room = await prisma.room.findUnique({
    where: { roomCode },
    include: { currentSession: true },
  });
  if (!room) return [];
  const currentSessionStartedAt = room.currentSession?.startedAt || null;

  const where = currentSessionStartedAt
    ? {
      roomId: room.id,
      userId: { not: room.hostId },
      OR: [
        { answers: { some: { answeredAt: { gte: currentSessionStartedAt } } } },
      ],
    }
    : { roomId: room.id, userId: { not: room.hostId } };

  const parts = await prisma.participant.findMany({
    where,
    distinct: ['userId'],
    orderBy: [{ score: 'desc' }, { joinedAt: 'asc' }],
    include: { user: true },
  });
  return parts.map((p) => ({ userId: p.userId, username: p.user.username, score: p.score }));
}

async function runSession(room, nsp, options = {}) {
  // room: prisma Room object with id, quizId, roomCode
  try {
    const sessionId = options.sessionId || room.currentSessionId || null;
    const quiz = await prisma.quiz.findUnique({ where: { id: room.quizId }, include: { questions: { orderBy: { orderNum: 'asc' }, include: { answerOptions: true } } } });
    if (!quiz) return;
    const questions = quiz.questions || [];
    const timeLimit = quiz.timeLimitPerQuestion || 20;

    // helper to emit leaderboard
    const emitLeaderboard = async () => {
      const lb = await getLeaderboardByRoomCode(room.roomCode);
      nsp.to(`room:${room.roomCode}`).emit('leaderboard', { leaderboard: lb });
    };

    // Try to acquire a lock so only one instance will run this session
    console.log(`[runSession] single-instance: using DB room fields for resume for room ${room.roomCode}`);
    // load room state from DB for resume
    const roomFromDb = await prisma.room.findUnique({ where: { id: room.id } });
    let state = null;
    if (roomFromDb) {
      state = { currentQuestionIndex: roomFromDb.currentQuestionIndex, questionStartTimestamp: roomFromDb.questionStartTime ? new Date(roomFromDb.questionStartTime).getTime() : null };
    }
    console.log(`[runSession] loaded state from DB for room ${room.roomCode}:`, state);
    let startIndex = 0;
    let resumeRemainingMs = null;
    if (state && state.currentQuestionIndex != null) {
      startIndex = state.currentQuestionIndex;
      if (state.questionStartTimestamp) {
        const elapsed = Date.now() - state.questionStartTimestamp;
        const waitMsFull = (options.timeLimitSeconds || timeLimit) * 1000;
        resumeRemainingMs = Math.max(0, waitMsFull - elapsed);
      }
    }

  console.log(`[runSession] starting session for room ${room.roomCode} from index ${startIndex} (resumeRemainingMs=${resumeRemainingMs})`);
  nsp.to(`room:${room.roomCode}`).emit('session-runner-started', { roomId: room.id, resumeFrom: startIndex });

    for (let i = startIndex; i < questions.length; i++) {
      const q = questions[i];
      // set currentQuestionIndex
      await prisma.room.update({ where: { id: room.id }, data: { currentQuestionIndex: i, questionStartTime: new Date() } });
    // persist currentQuestionIndex and questionStartTime in DB so it survives restart
    const questionStartTimestamp = new Date();
    await prisma.room.update({ where: { id: room.id }, data: { currentQuestionIndex: i, questionStartTime: questionStartTimestamp } });
    console.log(`[runSession] saved DB state for room ${room.roomCode} index=${i} questionStartTimestamp=${questionStartTimestamp}`);

      nsp.to(`room:${room.roomCode}`).emit('question-start', { question: q });
      // determine wait time: if resuming and this is first resumed question, use remainingMs
      let waitMs = (options.timeLimitSeconds || timeLimit) * 1000;
      if (i === startIndex && resumeRemainingMs != null) waitMs = resumeRemainingMs;

      await new Promise((r) => setTimeout(r, waitMs));
      nsp.to(`room:${room.roomCode}`).emit('question-end', { questionId: q.id });
      await emitLeaderboard();
  // update state after question end in DB
  await prisma.room.update({ where: { id: room.id }, data: { currentQuestionIndex: i + 1, questionStartTime: null } });
  console.log(`[runSession] question ended for room ${room.roomCode} index=${i}, updated DB currentQuestionIndex=${i + 1}`);
    }

  // single-instance: nothing to release

    // finalize session
    await prisma.room.update({ where: { id: room.id }, data: { status: 'FINISHED', currentQuestionIndex: -1, currentSessionId: null } });
    if (sessionId) {
      await prisma.quizSession.update({ where: { id: sessionId }, data: { status: 'FINISHED', finishedAt: new Date() } });
    }

    // compute quiz results per participant and persist
    let participantWhere = { roomId: room.id, userId: { not: room.hostId } };
    if (sessionId) {
      const currentSession = await prisma.quizSession.findUnique({ where: { id: sessionId }, select: { startedAt: true } });
      if (currentSession?.startedAt) {
        participantWhere = {
          roomId: room.id,
          userId: { not: room.hostId },
          OR: [
            { answers: { some: { answeredAt: { gte: currentSession.startedAt } } } },
          ],
        };
      }
    }

    const participants = await prisma.participant.findMany({ where: participantWhere, include: { user: true } });
    for (const p of participants) {
      const answers = await prisma.answer.findMany({ where: { participantId: p.id } });
      const totalScore = p.score || 0;
      const correctAnswers = answers.filter((a) => a.isCorrect).length;
      const totalQuestions = questions.length;
      await prisma.quizResult.create({ data: { roomId: room.id, sessionId, userId: p.userId, quizId: room.quizId, totalScore, correctAnswers, totalQuestions, position: 0 } });
      await prisma.user.update({
        where: { id: p.userId },
        data: { totalScore: { increment: totalScore } },
      });
    }

    // assign positions only within the current session
    const results = await prisma.quizResult.findMany({
      where: { sessionId },
      orderBy: [{ totalScore: 'desc' }, { completedAt: 'asc' }],
    });
    let prevScore = null;
    let prevPosition = 0;
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      const position = (r.totalScore === prevScore) ? prevPosition : (i + 1);
      await prisma.quizResult.update({ where: { id: r.id }, data: { position } });
      prevScore = r.totalScore;
      prevPosition = position;
    }

    const finalResults = await prisma.quizResult.findMany({
      where: { sessionId },
      include: { user: true },
      orderBy: [{ position: 'asc' }, { totalScore: 'desc' }],
    });

    const finalLb = finalResults.map((item) => ({
      userId: item.userId,
      username: item.user?.username || `Пользователь #${item.userId}`,
      score: item.totalScore || 0,
    }));

    // Reset presence after session end so next lobby does not show stale connected users.
    await prisma.participant.updateMany({
      where: { roomId: room.id },
      data: { isConnected: false, leftAt: new Date() },
    });

    nsp.to(`room:${room.roomCode}`).emit('session-ended', { leaderboard: finalLb });
  } catch (err) {
    console.error('runSession error', err);
  }
}

// helper to resume any active sessions stored in DB -- called on server start
async function resumeSessions(nsp) {
  try {
    // find rooms that are ACTIVE or have a currentQuestionIndex >= 0 (in-progress)
    const rooms = await prisma.room.findMany({ where: { OR: [{ status: 'ACTIVE' }, { currentQuestionIndex: { gte: 0 } }] } });
    console.log('[resumeSessions] found active rooms to resume:', rooms.map((r) => ({ id: r.id, roomCode: r.roomCode, currentQuestionIndex: r.currentQuestionIndex })));
    for (const room of rooms) {
      try {
        console.log(`[resumeSessions] attempting resume for room ${room.roomCode} id=${room.id}`);
        runSession(room, nsp).catch((e) => console.error('resume runSession failed', e));
      } catch (err) {
        console.error('resumeSessions per-room error', err);
      }
    }
  } catch (err) {
    console.error('resumeSessions error', err);
  }
}

module.exports = { createRoom, startQuiz, processAnswer, getParticipantByUserAndSocket, getLeaderboardByRoomCode, runSession, resumeSessions };
