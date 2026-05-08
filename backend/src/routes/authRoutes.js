const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', validate([
  body('username').isString().notEmpty().withMessage('Введите имя пользователя'),
  body('email').isEmail().withMessage('Введите корректный email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен быть не менее 6 символов'),
] ), register);

router.post('/login', authLimiter, validate([
  body('email').isEmail().withMessage('Введите корректный email'),
  body('password').isString().notEmpty().withMessage('Введите пароль'),
] ), login);

router.get('/me', protect, me);

module.exports = router;
