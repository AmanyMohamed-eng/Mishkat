import mongoose, { Schema, type InferSchemaType } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

const narrationSchema = new Schema(
  {
    book: {
      type: Schema.Types.ObjectId,
      ref: "HadithBook",
      required: true,
    },

    hadithNumber: {
      type: String,
      required: true,
      trim: true,
    },

    chapter: {
      type: String,
      default: "",
    },

    narrator: {
      type: String,
      default: "",
      trim: true,
    },

    grade: {
      type: String,
      enum: ["sahih", "hasan", "daif", "mawdu", "unknown"],
      default: "unknown",
    },

    gradingScholar: {
      type: String,
      default: "",
    },

    sourceUrl: {
      type: String,
      default: "",
    },

    wording: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  },
);

const hadithSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    textArabic: {
      type: String,
      required: true,
      trim: true,
    },

    textEnglish: {
      type: String,
      default: "",
      trim: true,
    },

    hadithType: {
      type: String,
      enum: ["nabawi", "qudsi"],
      required: true,
      index: true,
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "HadithCategory",
      required: true,
      index: true,
    },

    primaryNarrator: {
      type: String,
      required: true,
      trim: true,
    },

    primaryGrade: {
      type: String,
      enum: ["sahih", "hasan", "daif", "mawdu", "unknown"],
      required: true,
      index: true,
    },

    narrations: {
      type: [narrationSchema],
      validate: {
        validator: (value: unknown[]) => value.length > 0,
        message: "At least one narration is required.",
      },
    },

    explanation: {
      type: String,
      default: "",
    },

    benefits: {
      type: [String],
      default: [],
    },

    relatedTopics: {
      type: [String],
      default: [],
    },

    occasion: {
      type: String,
      default: "",
    },

    keywords: {
      type: [String],
      default: [],
    },

    order: {
      type: Number,
      required: true,
      min: 1,
    },

    reviewedBy: {
      type: String,
      default: "",
    },

    reviewNotes: {
      type: String,
      default: "",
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

hadithSchema.index({
  title: "text",
  textArabic: "text",
  textEnglish: "text",
  keywords: "text",
});

hadithSchema.index({
  category: 1,
  order: 1,
});

hadithSchema.index({
  hadithType: 1,
  primaryGrade: 1,
  status: 1,
});

export type IHadith = InferSchemaType<typeof hadithSchema>;

const Hadith = mongoose.model("Hadith", hadithSchema);

export default Hadith;
