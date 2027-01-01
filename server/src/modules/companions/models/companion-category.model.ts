import mongoose, { Schema } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

export interface ICompanionCategory extends mongoose.Document {
  nameArabic: string;
  nameEnglish: string;
  slug: string;
  description: string;
  order: number;
  status: ContentStatus;
}

const companionCategorySchema = new Schema<ICompanionCategory>(
  {
    nameArabic: {
      type: String,
      required: true,
      trim: true,
    },

    nameEnglish: {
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
    },

    status: {
      type: String,
      enum: [...CONTENT_STATUSES],
      default: "draft" satisfies ContentStatus,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const CompanionCategory = mongoose.model<ICompanionCategory>(
  "CompanionCategory",
  companionCategorySchema,
);

export default CompanionCategory;
