const dotenv = require("dotenv");

dotenv.config();

function getEnv(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Missing env var: ${name}`);
  return value;
}

module.exports = {
  PORT: Number(getEnv("PORT", 8000)),
  NODE_ENV: getEnv("NODE_ENV", "development"),
  MONGO_URI: getEnv("MONGO_URI"),
  JWT_SECRET: getEnv("JWT_SECRET"),
  JWT_EXPIRES_IN: getEnv("JWT_EXPIRES_IN", "7d"),
  CLIENT_URL: getEnv("CLIENT_URL", "http://localhost:5173"),
  RATE_LIMIT_WINDOW: Number(getEnv("RATE_LIMIT_WINDOW", 15)),
  RATE_LIMIT_MAX: Number(getEnv("RATE_LIMIT_MAX", 100))
};

