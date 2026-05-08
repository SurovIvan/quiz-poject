const { Server } = require('socket.io');
const { verifyToken } = require('./utils/jwt');
const sessionService = require('./services/sessionService');
const prisma = require('./config/database');

let io;

function getAllowedOrigins() {
  return (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function initSockets(server) {
  const allowedOrigins = getAllowedOrigins();
  io = new Server(server, {
    path: '/socket.io',
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
    },
  });
  const nsp = io.of('/quiz');

  nsp.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const payload = verifyToken(token);
      socket.user = payload;
      return next();
    } catch (err) {
      return next(err);
    }
  });

  nsp.on('connection', (socket) => {
    const markLeftByRoomCode = async (roomCode) => {
      if (!roomCode || !socket.user?.userId) return;
      const room = await prisma.room.findUnique({ where: { roomCode }, select: { id: true } });
      if (!room) return;
      await prisma.participant.updateMany({
        where: { roomId: room.id, userId: socket.user.userId, isConnected: true },
        data: { isConnected: false, leftAt: new Date() },
      });
    };

    socket.on('join-room', ({ roomCode }) => {
      if (!roomCode) return socket.emit('error', 'roomCode required');
      socket.join(`room:${roomCode}`);
      nsp.to(`room:${roomCode}`).emit('participant-joined', { user: socket.user });
    });

    socket.on('leave-room', async ({ roomCode }) => {
      await markLeftByRoomCode(roomCode);
      socket.leave(`room:${roomCode}`);
      nsp.to(`room:${roomCode}`).emit('participant-left', { user: socket.user });
    });

    socket.on('send-emoji', ({ emojiType }) => {
      const room = Array.from(socket.rooms).find((r) => r.startsWith('room:'));
      if (room) nsp.to(room).emit('emoji-rain', { emojiType, count: 1, senderId: socket.user.userId });
    });

    socket.on('submit-answer', async ({ questionId, answerOptionId }) => {
      try {
        const participant = await sessionService.getParticipantByUserAndSocket(socket.user.userId);
        if (!participant) return socket.emit('error', 'Participant not found');
        await sessionService.processAnswer(participant.id, questionId, answerOptionId);
        // broadcast updated leaderboard for the room
        const room = Array.from(socket.rooms).find((r) => r.startsWith('room:'));
        if (room) {
          const roomCode = room.replace('room:', '');
          const leaderboard = await sessionService.getLeaderboardByRoomCode(roomCode);
          nsp.to(room).emit('leaderboard', { leaderboard });
        }
      } catch (err) {
        socket.emit('error', err.message || 'submit failed');
      }
    });

    socket.on('disconnect', async () => {
      const joinedRooms = Array.from(socket.rooms)
        .filter((room) => room.startsWith('room:'))
        .map((room) => room.replace('room:', ''));

      for (const roomCode of joinedRooms) {
        await markLeftByRoomCode(roomCode);
        nsp.to(`room:${roomCode}`).emit('participant-left', { user: socket.user });
      }
    });
  });
}

function getNamespace() {
  return io ? io.of('/quiz') : null;
}

module.exports = { initSockets, getNamespace };
