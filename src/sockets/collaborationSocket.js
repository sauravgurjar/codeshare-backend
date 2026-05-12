const Snippet = require("../models/Snippet");
const socketService = require("../services/socketService");
const logger = require("../utils/logger");

const AUTOSAVE_MS = 2500;

function roomId(snippetId) {
  return `snippet:${snippetId}`;
}

function registerCollaboration(io) {
  io.on("connection", (socket) => {
    socket.on("join-snippet", async ({ snippetId }) => {
      try {
        if (!snippetId) return;
        const snippet = await Snippet.findById(snippetId).lean();
        if (!snippet) return socket.emit("error", { message: "Snippet not found" });

        if (snippet.visibility === "private" && snippet.ownerId.toString() !== socket.user.id) {
          return socket.emit("error", { message: "Forbidden" });
        }

        await socket.join(roomId(snippetId));
        socket.data.snippetId = snippetId;
        socketService.addUser(snippetId, socket.id, { userId: socket.user.id, name: socket.user.name });

        const users = socketService.getUsersList(snippetId);
        io.to(roomId(snippetId)).emit("active-users", { snippetId, users });
        socket.emit("snippet-state", { snippetId, code: snippet.code, updatedAt: snippet.updatedAt });
      } catch (err) {
        logger.warn("join-snippet failed", { message: err.message });
        socket.emit("error", { message: "Join failed" });
      }
    });

    socket.on("leave-snippet", async (snippetId) => {
      const id = snippetId || socket.data.snippetId;
      if (!id) return;
      socketService.removeUser(id, socket.id);
      socket.data.snippetId = null;
      await socket.leave(roomId(id));
      const users = socketService.getUsersList(id);
      io.to(roomId(id)).emit("active-users", { snippetId: id, users });
      if (users.length === 0) socketService.clearSavesForSnippet(id);
    });

    socket.on("code-change", async ({ snippetId, code }) => {
      const id = snippetId || socket.data.snippetId;
      if (!id || typeof code !== "string") return;

      const snippet = await Snippet.findById(id).select("visibility ownerId").lean();
      if (!snippet) return socket.emit("error", { message: "Snippet not found" });
      if (snippet.visibility === "private" && snippet.ownerId.toString() !== socket.user.id) {
        return socket.emit("error", { message: "Forbidden" });
      }

      socket.to(roomId(id)).emit("code-updated", { snippetId: id, code, updatedBy: socket.user.id });
      socketService.scheduleAutosave(id, code, AUTOSAVE_MS);
    });

    socket.on("cursor-change", ({ snippetId, cursor }) => {
      const id = snippetId || socket.data.snippetId;
      if (!id) return;
      socket.to(roomId(id)).emit("cursor-updated", { snippetId: id, userId: socket.user.id, cursor });
    });

    socket.on("typing", ({ snippetId, isTyping }) => {
      const id = snippetId || socket.data.snippetId;
      if (!id) return;
      socket.to(roomId(id)).emit("typing-updated", { snippetId: id, userId: socket.user.id, isTyping: Boolean(isTyping) });
    });

    socket.on("disconnect", () => {
      const id = socket.data.snippetId;
      if (!id) return;
      socketService.removeUser(id, socket.id);
      const users = socketService.getUsersList(id);
      io.to(roomId(id)).emit("active-users", { snippetId: id, users });
      if (users.length === 0) socketService.clearSavesForSnippet(id);
    });
  });
}

module.exports = registerCollaboration;

