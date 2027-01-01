import mongoose, { Schema, type Document } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

export const AZKAR_CATEGORIES = [
  "morning",
  "evening",
  "after-prayer",
  "sleep",
  "waking-up",
  "general",
] as const;

export type AzkarCategory = (typeof AZKAR_CATEGORIES)[number];

export interface IAzkarReference {
  title: string;
  author?: string;
  sourceUrl?: string;
  hadithGrade?: string;
}

export interface IAzkar extends Document {
  order: number;
  category: AzkarCategory;
  section?: string;
  title: string;
  text: string;
  repeatCount: number;
  virtue?: string;
  reference: IAzkarReference;
  audioUrl?: string | null;
  status: ContentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const referenceSchema = new Schema<IAzkarReference>(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, trim: true },
    sourceUrl: { type: String, trim: true },
    hadithGrade: { type: String, trim: true },
  },
  { _id: false },
);

const azkarSchema = new Schema<IAzkar>(
  {
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    section: { type: String, trim: true, index: true },
    category: {
      type: String,
      enum: AZKAR_CATEGORIES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    repeatCount: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    virtue: {
      type: String,
      trim: true,
    },
    reference: {
      type: referenceSchema,
      required: true,
    },
    audioUrl: {
      type: String,
      default: null,
      trim: true,
    },
    status: {
      type: String,
      enum: [...CONTENT_STATUSES],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

azkarSchema.index({ status: 1, category: 1 });
azkarSchema.index({ title: "text", text: "text" });
azkarSchema.index({ category: 1, order: 1 }, { unique: true });

const Azkar = mongoose.model<IAzkar>("Azkar", azkarSchema);

export default Azkar;
