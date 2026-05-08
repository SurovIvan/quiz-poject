const { validationResult } = require('express-validator');
const { ValidationError } = require('../utils/errors');

function validate(rules) {
  return async (req, res, next) => {
    await Promise.all(rules.map((r) => r.run(req)));
    const result = validationResult(req);
    if (!result.isEmpty()) {
      const msg = result.array().map((i) => i.msg).join(', ');
      return next(new ValidationError(msg));
    }
    return next();
  };
}

module.exports = validate;
