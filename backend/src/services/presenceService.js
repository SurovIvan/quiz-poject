const prisma = require('../config/database');

async function ping(userId, roomCode) {
  const room = await prisma.room.findUnique({ where: { roomCode } });
  if (!room) return null;
  const participant = await prisma.participant.updateMany({ where: { roomId: room.id, userId }, data: { isConnected: true } });
  return participant;
}

async function markOffline(userId, roomCode) {
  const room = await prisma.room.findUnique({ where: { roomCode } });
  if (!room) return null;
  const participant = await prisma.participant.updateMany({ where: { roomId: room.id, userId }, data: { isConnected: false, leftAt: new Date() } });
  return participant;
}

module.exports = { ping, markOffline };
