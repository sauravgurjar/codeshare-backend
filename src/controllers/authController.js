const asyncHandler = require("../middleware/asyncMiddleware");
const authService = require("../services/authService");
const { ok } = require("../utils/responseHandler");

exports.register = asyncHandler(async (req, res) => {
  const { token, user } = await authService.register(req.body);
  return ok(res, { token, user }, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { token, user } = await authService.login(req.body);
  return ok(res, { token, user });
});

exports.me = asyncHandler(async (req, res) => ok(res, req.user));

exports.logout = asyncHandler(async (req, res) => ok(res, { message: "Logged out" }));

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { created, token } = await authService.createPasswordReset(req.body.email);
  const payload = { message: "If the email exists, a reset link will be sent." };
  if (created && process.env.NODE_ENV !== "production") payload.devResetToken = token;
  return ok(res, payload);
});
