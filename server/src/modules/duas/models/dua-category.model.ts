import mongoose, { Schema, type InferSchemaType } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

const duaCategorySchema = new Schema(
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
      default: "",
    },
    order: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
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

export type IDuaCategory = InferSchemaType<typeof duaCategorySchema>;

const DuaCategory = mongoose.model("DuaCategory", duaCategorySchema);

export default DuaCategory;
