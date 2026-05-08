function sendResponse(res, statusCode = 200, data = null, message = 'ok') {
  const payload = { success: statusCode >= 200 && statusCode < 300, data, message };
  return res.status(statusCode).json(payload);
}

module.exports = { sendResponse };
