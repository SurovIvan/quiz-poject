const prisma = require('../config/database');
const bcrypt = require('bcryptjs');
const { signToken } = require('../utils/jwt');
const { sendResponse } = require('../utils/response');
const { AppError } = require('../utils/errors');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Registered
 */
async function register(req, res, next) {
  try {
    const { username, email, password, role } = req.body;
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const user = await prisma.user.create({ data: { username, email, passwordHash, role } });
    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    return sendResponse(res, 201, { token, user: { id: user.id, username: user.username, email: user.email, role: user.role } }, 'Registered');
  } catch (err) {
    return next(err);
  }
}

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Logged in
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError('Invalid credentials', 401);
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) throw new AppError('Invalid credentials', 401);
    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    return sendResponse(res, 200, { token, user: { id: user.id, username: user.username, email: user.email, role: user.role } }, 'Logged in');
  } catch (err) {
    return next(err);
  }
}

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Current user profile (requires auth)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return sendResponse(res, 404, null, 'Not found');
    return sendResponse(res, 200, { id: user.id, username: user.username, email: user.email, role: user.role }, 'OK');
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, me };
