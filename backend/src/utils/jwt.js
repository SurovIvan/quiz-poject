const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('./errors');

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRY || '7d' });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new UnauthorizedError('Invalid token');
  }
}

module.exports = { signToken, verifyToken };
