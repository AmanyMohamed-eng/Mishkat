import { Schema, model, type InferSchemaType } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

const referenceSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      trim: true,
      default: null,
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    _id: false,
    versionKey: false,
  },
);

const videoSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    speaker: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      enum: ["youtube"],
      default: "youtube",
      required: true,
    },
  },
  {
    _id: false,
    versionKey: false,
  },
);

const asmaNameSchema = new Schema(
  {
    order: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 99,
    },
    nameArabic: {
      type: String,
      required: true,
      trim: true,
    },
    transliteration: {
      type: String,
      required: true,
      trim: true,
    },
    meaning: {
      type: String,
      required: true,
      trim: true,
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
    },
    references: {
      type: [referenceSchema],
      required: true,
      default: [],
    },
    video: {
      type: videoSchema,
      default: null,
    },
    status: {
      type: String,
      enum: [...CONTENT_STATUSES],
      default: "draft" satisfies ContentStatus,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: true,
  },
);

asmaNameSchema.index({ nameArabic: 1 });
asmaNameSchema.index({ status: 1, order: 1 });

export type IAsmaName = InferSchemaType<typeof asmaNameSchema>;

const AsmaName = model<IAsmaName>("AsmaName", asmaNameSchema);

export default AsmaName;
