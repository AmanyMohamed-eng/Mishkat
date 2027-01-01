import mongoose, { Schema, type InferSchemaType } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

const duaSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "DuaCategory",
      required: true,
      index: true,
    },
    textArabic: {
      type: String,
      required: true,
      trim: true,
    },
    translation: {
      type: String,
      default: "",
      trim: true,
    },
    transliteration: {
      type: String,
      default: "",
      trim: true,
    },
    sourceType: {
      type: String,
      enum: ["quran", "hadith"],
      required: true,
      index: true,
    },
    source: {
      book: {
        type: String,
        required: true,
      },
      reference: {
        type: String,
        required: true,
      },
      narrator: {
        type: String,
        default: "",
      },
      hadithGrade: {
        type: String,
        enum: ["sahih", "hasan", "daif", "not_applicable"],
        default: "not_applicable",
      },
      sourceUrl: {
        type: String,
        default: "",
      },
    },
    repeatCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    occasion: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    order: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: [...CONTENT_STATUSES],
      default: "draft" satisfies ContentStatus,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

duaSchema.index({ category: 1, order: 1 });
duaSchema.index({ status: 1, createdAt: -1 });
duaSchema.index({ title: "text", textArabic: "text" });

export type IDua = InferSchemaType<typeof duaSchema>;

const Dua = mongoose.model("Dua", duaSchema);

export default Dua;
