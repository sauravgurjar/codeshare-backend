const { Server } = require("socket.io");
const { CLIENT_URL, NODE_ENV } = require("./env");
const logger = require("../utils/logger");

function createIO(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: CLIENT_URL,
      credentials: true
    }
  });

  io.engine.on("connection_error", (err) => {
    logger.warn("Socket engine connection error", {
      code: err.code,
      message: err.message
    });
  });

  if (NODE_ENV !== "production") {
    io.on("connection", (socket) => {
      logger.info("Socket connected", { socketId: socket.id });
      socket.on("disconnect", (reason) => {
        logger.info("Socket disconnected", { socketId: socket.id, reason });
      });
    });
  }

  return io;
}

module.exports = createIO;

