const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

async function register({ name, email, password }) {
  const exists = await User.findOne({ email });
  if (exists) {
    const err = new Error("Email already in use");
    err.statusCode = 409;
    throw err;
  }
  const user = await User.create({ name, email, password });
  const token = generateToken({ id: user._id.toString() });
  return { token, user };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }
  const ok = await user.comparePassword(password);
  if (!ok) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }
  const token = generateToken({ id: user._id.toString() });
  user.password = undefined;
  return { token, user };
}

async function createPasswordReset(email) {
  const user = await User.findOne({ email }).select("+passwordResetTokenHash +passwordResetExpiresAt");
  if (!user) return { created: false };

  const token = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  return { created: true, token };
}

module.exports = { register, login, createPasswordReset };

