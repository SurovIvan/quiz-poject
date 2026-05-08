const { verifyToken } = require('../utils/jwt');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');

function protect(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return next(new UnauthorizedError('No token provided'));
  const token = auth.split(' ')[1];
  try {
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch (err) {
    return next(err);
  }
}

function organizerOnly(req, res, next) {
  if (!req.user) return next(new UnauthorizedError());
  if (req.user.role !== 'ORGANIZER') return next(new ForbiddenError('Organizer role required'));
  return next();
}

module.exports = { protect, organizerOnly };
