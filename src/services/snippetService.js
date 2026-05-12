const mongoose = require("mongoose");
const Snippet = require("../models/Snippet");

function canAccess(snippet, user) {
  if (snippet.visibility === "public") return true;
  if (!user) return false;
  return snippet.ownerId.toString() === user._id.toString();
}

function ensureOwner(snippet, user) {
  if (!user || snippet.ownerId.toString() !== user._id.toString()) {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }
}

function buildListQuery({ ownerId, language, visibility }, user) {
  const q = {};
  if (ownerId && mongoose.isValidObjectId(ownerId)) q.ownerId = ownerId;
  if (language) q.language = language;
  if (visibility) q.visibility = visibility;

  // Enforce private visibility access
  if (q.visibility === "private") {
    if (!user) {
      const err = new Error("Unauthorized");
      err.statusCode = 401;
      throw err;
    }
    q.ownerId = user._id;
  } else if (!user) {
    q.visibility = "public";
  } else if (!q.ownerId) {
    // include public + own private when listing without owner filter
    q.$or = [{ visibility: "public" }, { visibility: "private", ownerId: user._id }];
    delete q.visibility;
  }

  return q;
}

async function list({ ownerId, language, visibility, page = 1, limit = 20 }, user) {
  const q = buildListQuery({ ownerId, language, visibility }, user);
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Snippet.find(q).sort({ updatedAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    Snippet.countDocuments(q)
  ]);
  return { items, page: Number(page), limit: Number(limit), total };
}

async function search({ query, ownerId, language, visibility }, user) {
  const q = buildListQuery({ ownerId, language, visibility }, user);
  if (query && query.trim()) {
    q.$text = { $search: query.trim() };
  }
  const items = await Snippet.find(q).sort({ updatedAt: -1 }).limit(50).lean();
  return { items };
}

async function getById(id, user) {
  const snippet = await Snippet.findById(id).lean();
  if (!snippet) {
    const err = new Error("Snippet not found");
    err.statusCode = 404;
    throw err;
  }
  if (!canAccess(snippet, user)) {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }
  return snippet;
}

async function create({ ownerId, title, language, code, visibility, tags }) {
  const snippet = await Snippet.create({ ownerId, title, language, code: code ?? "", visibility: visibility ?? "public", tags: tags ?? [] });
  return snippet.toObject();
}

async function update(id, updates, user) {
  const snippet = await Snippet.findById(id);
  if (!snippet) {
    const err = new Error("Snippet not found");
    err.statusCode = 404;
    throw err;
  }
  ensureOwner(snippet, user);
  Object.assign(snippet, updates);
  await snippet.save();
  return snippet.toObject();
}

async function remove(id, user) {
  const snippet = await Snippet.findById(id);
  if (!snippet) {
    const err = new Error("Snippet not found");
    err.statusCode = 404;
    throw err;
  }
  ensureOwner(snippet, user);
  await snippet.deleteOne();
}

module.exports = { list, search, getById, create, update, remove, canAccess };

