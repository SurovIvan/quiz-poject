const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, organizerOnly } = require('../middleware/auth');
const quizController = require('../controllers/quizController');

router.post('/', protect, organizerOnly, validate([
  body('title').isString().notEmpty(),
]), quizController.createQuiz);

router.get('/', protect, organizerOnly, quizController.getMyQuizzes);
router.get('/public', protect, quizController.getPublicQuizzes);
router.get('/public/:quizId', protect, quizController.getQuizById);

router.get('/:quizId', protect, organizerOnly, quizController.getQuizById);
router.put('/:quizId', protect, organizerOnly, validate([ body('title').optional().isString() ]), quizController.updateQuiz);
router.delete('/:quizId', protect, organizerOnly, quizController.deleteQuiz);
router.post('/:quizId/publish', protect, organizerOnly, quizController.publishQuiz);
router.post('/:quizId/unpublish', protect, organizerOnly, quizController.unpublishQuiz);

module.exports = router;

