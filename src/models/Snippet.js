const mongoose = require("mongoose");
const { LANGUAGES, VISIBILITY } = require("../utils/constants");

const snippetSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    language: { type: String, required: true, enum: LANGUAGES, index: true },
    code: { type: String, default: "" },
    visibility: { type: String, enum: VISIBILITY, default: "public", index: true },
    tags: { type: [String], default: [], index: true },
    favorites: { type: [mongoose.Schema.Types.ObjectId], ref: "User", default: [] }
  },
  { timestamps: true }
);

snippetSchema.index({ createdAt: -1 });
// MongoDB text indexes default to using a field named "language" as a language override.
// Our schema has a "language" field like "javascript", which is not a supported text language,
// so we must disable/override that behavior.
snippetSchema.index(
  { title: "text", code: "text", tags: "text" },
  { default_language: "none", language_override: "textLanguage" }
);

module.exports = mongoose.model("Snippet", snippetSchema);
