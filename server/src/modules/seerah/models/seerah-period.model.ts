import mongoose, { Schema, InferSchemaType } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

const seerahPeriodSchema = new Schema(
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
    description: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },
    startLabel: {
      type: String,
      default: "",
    },
    endLabel: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: null,
    },
    videoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    videoTitle: {
      type: String,
      default: "",
      trim: true,
    },
    videoChannel: {
      type: String,
      default: "",
      trim: true,
    },
    videoStartSeconds: {
      type: Number,
      default: 0,
      min: 0,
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

seerahPeriodSchema.index({ order: 1, status: 1 });

export type SeerahPeriodDocument = InferSchemaType<typeof seerahPeriodSchema>;

const SeerahPeriod =
  mongoose.models.SeerahPeriod ||
  mongoose.model("SeerahPeriod", seerahPeriodSchema);

export default SeerahPeriod;
