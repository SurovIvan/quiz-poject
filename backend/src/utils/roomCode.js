const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // exclude 0,O,1,I

function generateRoomCode(length = 6) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return out;
}

module.exports = { generateRoomCode };
