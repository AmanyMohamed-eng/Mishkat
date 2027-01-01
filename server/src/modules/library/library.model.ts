import { Schema, model } from "mongoose";

const schema = new Schema({
  type: { type: String, enum: ["prophet", "tabii", "place", "sunnah"], required: true },
  slug: { type: String, required: true },
  nameArabic: { type: String, required: true },
  summary: { type: String, required: true },
  ayahRefs: { type: [String], default: [] },
  hadithSlugs: { type: [String], default: [] },
  sources: { type: [String], required: true },
  order: { type: Number, required: true },
  status: { type: String, enum: ["draft", "under_review", "approved", "published", "archived"], default: "draft" },
}, { timestamps: true, versionKey: false });
schema.index({ type: 1, slug: 1 }, { unique: true });
export default model("Library", schema);
