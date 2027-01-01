import mongoose, { Schema, InferSchemaType } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

const sourceSchema = new Schema(
  {
    title: { type: String, required: true },
    author: { type: String, default: "" },
    sourceType: {
      type: String,
      enum: [
        "quran",
        "hadith",
        "seerah_book",
        "history_book",
        "academic_reference",
      ],
      required: true,
    },
    volume: { type: String, default: "" },
    page: { type: String, default: "" },
    chapter: { type: String, default: "" },
    sourceUrl: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { _id: false },
);

const relatedTextSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["quran", "hadith"],
      required: true,
    },
    referenceId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    referenceLabel: {
      type: String,
      required: true,
    },
  },
  { _id: false },
);

const seerahEventSchema = new Schema(
  {
    titleArabic: {
      type: String,
      required: true,
      trim: true,
    },
    titleEnglish: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    period: {
      type: Schema.Types.ObjectId,
      ref: "SeerahPeriod",
      required: true,
      index: true,
    },
    summary: {
      type: String,
      required: true,
    },
    contentArabic: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    dateLabel: {
      type: String,
      default: "",
    },
    dateHijri: {
      type: String,
      default: "",
    },
    dateGregorian: {
      type: String,
      default: "",
    },
    dateCertainty: {
      type: String,
      enum: ["established", "approximate", "disputed", "unknown"],
      default: "unknown",
    },
    location: {
      type: String,
      default: "",
    },
    characters: {
      type: [String],
      default: [],
    },
    relatedTexts: {
      type: [relatedTextSchema],
      default: [],
    },
    sources: {
      type: [sourceSchema],
      required: true,
      validate: {
        validator: (value: unknown[]) => value.length > 0,
        message: "Every event must have at least one source.",
      },
    },
    lessons: {
      type: [String],
      default: [],
    },
    keywords: {
      type: [String],
      default: [],
    },
    previousEvent: {
      type: Schema.Types.ObjectId,
      ref: "SeerahEvent",
      default: null,
    },
    nextEvent: {
      type: Schema.Types.ObjectId,
      ref: "SeerahEvent",
      default: null,
    },
    status: {
      type: String,
      enum: [...CONTENT_STATUSES],
      default: "draft" satisfies ContentStatus,
      index: true,
    },
    reviewedBy: {
      type: String,
      default: "",
    },
    reviewNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

seerahEventSchema.index({ period: 1, order: 1 });
seerahEventSchema.index({
  titleArabic: "text",
  contentArabic: "text",
  keywords: "text",
});

export type SeerahEventDocument = InferSchemaType<typeof seerahEventSchema>;

const SeerahEvent =
  mongoose.models.SeerahEvent ||
  mongoose.model("SeerahEvent", seerahEventSchema);

export default SeerahEvent;
