const express = require('express');
const router = express.Router();
const swaggerRoutes = require('./swaggerRoutes');
const authRoutes = require('./authRoutes');
const quizRoutes = require('./quizRoutes');
const questionRoutes = require('./questionRoutes');
const roomRoutes = require('./roomRoutes');
const sessionRoutes = require('./sessionRoutes');
const userRoutes = require('./userRoutes');

router.use('/auth', authRoutes);
router.use('/quizzes', quizRoutes);
router.use('/quizzes/:quizId/questions', questionRoutes);
router.use('/rooms', roomRoutes);
router.use('/rooms', sessionRoutes);
router.use('/users', userRoutes);
router.use('/', swaggerRoutes);

module.exports = router;
