const { AppError } = require('./errors');
const { sendResponse } = require('./response');

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (!(err instanceof AppError)) {
    console.error(err);
    err = new AppError(err.message || 'Internal Server Error', err.statusCode || 500);
  }
  return sendResponse(res, err.statusCode || 500, null, err.message || 'error');
}

module.exports = { errorHandler };
