const xss = require("xss");

function sanitizeValue(value) {
  if (typeof value === "string") return xss(value);
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) value[key] = sanitizeValue(value[key]);
  }
  return value;
}

function xssSanitize(req, _res, next) {
  req.body = sanitizeValue(req.body);
  req.query = sanitizeValue(req.query);
  req.params = sanitizeValue(req.params);
  next();
}

module.exports = xssSanitize;

