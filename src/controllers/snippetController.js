const asyncHandler = require("../middleware/asyncMiddleware");
const snippetService = require("../services/snippetService");
const { ok } = require("../utils/responseHandler");

exports.list = asyncHandler(async (req, res) => {
  const data = await snippetService.list(req.query, req.user);
  return ok(res, data);
});

exports.search = asyncHandler(async (req, res) => {
  const data = await snippetService.search(req.query, req.user);
  return ok(res, data);
});

exports.getById = asyncHandler(async (req, res) => {
  const snippet = await snippetService.getById(req.params.id, req.user);
  return ok(res, snippet);
});

exports.create = asyncHandler(async (req, res) => {
  const snippet = await snippetService.create({ ...req.body, ownerId: req.user._id });
  return res.status(201).json({ success: true, data: snippet });
});

exports.update = asyncHandler(async (req, res) => {
  const snippet = await snippetService.update(req.params.id, req.body, req.user);
  return ok(res, snippet);
});

exports.remove = asyncHandler(async (req, res) => {
  await snippetService.remove(req.params.id, req.user);
  return ok(res, { message: "Deleted" });
});

