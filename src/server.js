const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const createIO = require("./config/socket");
const { attachSocketAuth } = require("./sockets/socketAuth");
const registerCollaboration = require("./sockets/collaborationSocket");
const { PORT } = require("./config/env");
const logger = require("./utils/logger");

async function start() {
  await connectDB();

  const server = http.createServer(app);
  const io = createIO(server);
  attachSocketAuth(io);
  registerCollaboration(io);

  server.listen(PORT, () => logger.info(`Server listening on :${PORT}`));

  const shutdown = (signal) => {
    logger.info("Shutting down", { signal });
    io.close(() => server.close(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err) => {
  logger.error("Failed to start server", { err });
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.error("UnhandledRejection", { reason });
});

process.on("uncaughtException", (err) => {
  logger.error("UncaughtException", { message: err.message, stack: err.stack });
  process.exit(1);
});
