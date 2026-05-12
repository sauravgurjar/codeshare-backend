const logger = require("../utils/logger");

function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Not found: ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusFromError = err.statusCode || err.status;
  const status = statusFromError || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  const message = err.message || "Server error";

  logger.error(message, {
    status,
    path: req.originalUrl,
    method: req.method,
    stack: err.stack
  });

  res.status(status).json({
    success: false,
    message: status === 500 && process.env.NODE_ENV === "production" ? "Internal server error" : message
  });
}

module.exports = { notFound, errorHandler };
