const asyncHandler = require("../middleware/asyncMiddleware");
const { ok } = require("../utils/responseHandler");

exports.getMe = asyncHandler(async (req, res) => ok(res, req.user));

exports.updateMe = asyncHandler(async (req, res) => {
  const { name, avatarUrl } = req.body;
  if (name !== undefined) req.user.name = name;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;
  await req.user.save();
  return ok(res, req.user);
});

