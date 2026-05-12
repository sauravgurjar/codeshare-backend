const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/env");
const User = require("../models/User");
const logger = require("../utils/logger");

function attachSocketAuth(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error("Unauthorized"));
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id).lean();
      if (!user) return next(new Error("Unauthorized"));
      socket.user = { id: user._id.toString(), name: user.name, email: user.email };
      return next();
    } catch (err) {
      logger.warn("Socket auth failed", { message: err.message });
      return next(new Error("Unauthorized"));
    }
  });
}

module.exports = { attachSocketAuth };

