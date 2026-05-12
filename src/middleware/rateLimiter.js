const rateLimit = require("express-rate-limit");
const { RATE_LIMIT_WINDOW, RATE_LIMIT_MAX } = require("../config/env");

const apiLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW * 60 * 1000,
  limit: RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = apiLimiter;

