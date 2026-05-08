const prisma = require('../config/database');
const { sendResponse } = require('../utils/response');

/**
 * Add question to quiz
 * @swagger
 * /api/quizzes/{quizId}/questions:
 *   post:
 *     tags: [Questions]
 *     summary: Add a question to a quiz
 *     parameters:
 *       - in: path
 *         name: quizId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *               type:
 *                 type: string
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     text:
 *                       type: string
 *                     isCorrect:
 *                       type: boolean
 */
async function addQuestion(req, res, next) {
  try {
    const { quizId } = req.params;
    const data = req.body;
    const question = await prisma.question.create({ data: { quizId: parseInt(quizId, 10), text: data.text, type: data.type || 'TEXT', imageUrl: data.imageUrl || null, allowMultiple: !!data.allowMultiple, orderNum: data.orderNum || 0 } });
    if (Array.isArray(data.answers)) {
      for (const a of data.answers) {
        await prisma.answerOption.create({ data: { questionId: question.id, text: a.text, isCorrect: !!a.isCorrect, orderNum: a.orderNum || 0 } });
      }
    }
    return sendResponse(res, 201, question, 'Question added');
  } catch (err) {
    return next(err);
  }
}

async function updateQuestion(req, res, next) {
  try {
    const questionId = parseInt(req.params.questionId, 10);
    const data = req.body;
    const q = await prisma.question.update({ where: { id: questionId }, data });
    return sendResponse(res, 200, q, 'Updated');
  } catch (err) {
    return next(err);
  }
}

async function deleteQuestion(req, res, next) {
  try {
    const questionId = parseInt(req.params.questionId, 10);
    await prisma.question.delete({ where: { id: questionId } });
    return sendResponse(res, 200, null, 'Deleted');
  } catch (err) {
    return next(err);
  }
}

async function addOption(req, res, next) {
  try {
    const questionId = parseInt(req.params.questionId, 10);
    const { text, isCorrect, orderNum } = req.body;
    const option = await prisma.answerOption.create({ data: { questionId, text, isCorrect: !!isCorrect, orderNum: orderNum || 0 } });
    return sendResponse(res, 201, option, 'Option added');
  } catch (err) {
    return next(err);
  }
}

async function updateOption(req, res, next) {
  try {
    const optionId = parseInt(req.params.optionId, 10);
    const data = req.body;
    const opt = await prisma.answerOption.update({ where: { id: optionId }, data });
    return sendResponse(res, 200, opt, 'Updated');
  } catch (err) {
    return next(err);
  }
}

async function deleteOption(req, res, next) {
  try {
    const optionId = parseInt(req.params.optionId, 10);
    await prisma.answerOption.delete({ where: { id: optionId } });
    return sendResponse(res, 200, null, 'Deleted');
  } catch (err) {
    return next(err);
  }
}

module.exports = { addQuestion, updateQuestion, deleteQuestion, addOption, updateOption, deleteOption };
