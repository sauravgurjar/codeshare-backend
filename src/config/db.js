const mongoose = require("mongoose");
const { MONGO_URI } = require("./env");
const { NODE_ENV } = require("./env");
const logger = require("../utils/logger");

async function connectDB() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(MONGO_URI);
  logger.info("MongoDB connected");

  // In dev, keep indexes in sync (helps when index options change).
  if (NODE_ENV !== "production") {
    try {
      // Ensure models are registered before syncing.
      require("../models/User");
      const Snippet = require("../models/Snippet");
      await Snippet.syncIndexes();
      logger.info("MongoDB indexes synced");
    } catch (err) {
      logger.warn("MongoDB index sync failed", { message: err.message });
    }
  }
}

module.exports = connectDB;
