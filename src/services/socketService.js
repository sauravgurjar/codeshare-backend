const Snippet = require("../models/Snippet");

const roomUsers = new Map(); // snippetId -> Map(socketId -> { userId, name })
const saveState = new Map(); // snippetId -> { timer, code, lastSavedCode }

function getRoomMap(snippetId) {
  if (!roomUsers.has(snippetId)) roomUsers.set(snippetId, new Map());
  return roomUsers.get(snippetId);
}

function getUsersList(snippetId) {
  const m = roomUsers.get(snippetId);
  if (!m) return [];
  return Array.from(m.values());
}

function addUser(snippetId, socketId, user) {
  getRoomMap(snippetId).set(socketId, user);
}

function removeUser(snippetId, socketId) {
  const m = roomUsers.get(snippetId);
  if (!m) return;
  m.delete(socketId);
  if (m.size === 0) roomUsers.delete(snippetId);
}

function clearSavesForSnippet(snippetId) {
  const s = saveState.get(snippetId);
  if (s && s.timer) clearTimeout(s.timer);
  saveState.delete(snippetId);
}

async function saveSnippetIfChanged(snippetId) {
  const s = saveState.get(snippetId);
  if (!s) return;
  if (s.code === s.lastSavedCode) return;
  const updated = await Snippet.findByIdAndUpdate(snippetId, { code: s.code }, { new: true }).lean();
  if (updated) s.lastSavedCode = s.code;
}

function scheduleAutosave(snippetId, code, delayMs) {
  const current = saveState.get(snippetId) || { timer: null, code: "", lastSavedCode: "" };
  current.code = code;
  if (current.timer) clearTimeout(current.timer);
  current.timer = setTimeout(() => saveSnippetIfChanged(snippetId).catch(() => {}), delayMs);
  saveState.set(snippetId, current);
}

module.exports = {
  addUser,
  removeUser,
  getUsersList,
  scheduleAutosave,
  clearSavesForSnippet
};

