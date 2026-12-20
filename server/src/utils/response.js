function sendSuccess(res, statusCode, data, message = 'OK') {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { sendSuccess, escapeRegex };
