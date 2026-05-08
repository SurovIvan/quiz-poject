const express = require('express');
const router = express.Router({ mergeParams: true });
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, organizerOnly } = require('../middleware/auth');
const questionController = require('../controllers/questionController');

router.post('/', protect, organizerOnly, validate([
  body('text').isString().notEmpty(),
]), questionController.addQuestion);

router.put('/:questionId', protect, organizerOnly, questionController.updateQuestion);
router.delete('/:questionId', protect, organizerOnly, questionController.deleteQuestion);

router.post('/:questionId/options', protect, organizerOnly, validate([ body('text').isString().notEmpty() ]), questionController.addOption);
router.put('/:questionId/options/:optionId', protect, organizerOnly, questionController.updateOption);
router.delete('/:questionId/options/:optionId', protect, organizerOnly, questionController.deleteOption);

module.exports = router;
