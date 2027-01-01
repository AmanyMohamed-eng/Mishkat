import mongoose, { Schema, Types } from "mongoose";
import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../shared/content-status.js";

export type CompanionStatus = ContentStatus;

export interface ICompanionSource {
  title: string;
  author?: string;
  sourceType: "quran" | "hadith" | "biography" | "history" | "academic";
  volume?: string;
  page?: string;
  chapter?: string;
  hadithNumber?: string;
  grading?: string;
  sourceUrl?: string;
  notes?: string;
}

export interface ICompanion extends mongoose.Document {
  nameArabic: string;
  nameEnglish: string;
  fullName: string;
  slug: string;

  kunya?: string;
  laqab?: string;

  gender: "male" | "female";

  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;

  tribe?: string;

  father?: Types.ObjectId;
  mother?: Types.ObjectId;

  spouses: Types.ObjectId[];
  children: Types.ObjectId[];

  islamConversion?: string;
  islamConversionOrder?: number;

  description: string;
  biography: string;

  majorEvents: string[];
  virtues: string[];
  achievements: string[];

  categories: Types.ObjectId[];
  relatedCharacters: Types.ObjectId[];

  quranReferences: string[];
  hadithReferences: string[];

  sources: ICompanionSource[];

  videoUrl?: string;
  videoTitle?: string;
  videoChannel?: string;

  keywords: string[];

  status: CompanionStatus;
}

const sourceSchema = new Schema<ICompanionSource>(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, trim: true },

    sourceType: {
      type: String,
      enum: ["quran", "hadith", "biography", "history", "academic"],
      required: true,
    },

    volume: String,
    page: String,
    chapter: String,
    hadithNumber: String,
    grading: String,
    sourceUrl: String,
    notes: String,
  },
  { _id: false },
);

const companionSchema = new Schema<ICompanion>(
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

    fullName: {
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

    kunya: String,
    laqab: String,

    gender: {
      type: String,
      enum: ["male", "female"],
      required: true,
    },

    birthDate: String,
    deathDate: String,
    birthPlace: String,
    deathPlace: String,

    tribe: String,

    father: {
      type: Schema.Types.ObjectId,
      ref: "Companion",
      default: null,
    },

    mother: {
      type: Schema.Types.ObjectId,
      ref: "Companion",
      default: null,
    },

    spouses: [
      {
        type: Schema.Types.ObjectId,
        ref: "Companion",
      },
    ],

    children: [
      {
        type: Schema.Types.ObjectId,
        ref: "Companion",
      },
    ],

    islamConversion: String,
    islamConversionOrder: Number,

    description: {
      type: String,
      required: true,
      trim: true,
    },

    biography: {
      type: String,
      required: true,
      trim: true,
    },

    majorEvents: [String],
    virtues: [String],
    achievements: [String],

    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "CompanionCategory",
      },
    ],

    relatedCharacters: [
      {
        type: Schema.Types.ObjectId,
        ref: "Companion",
      },
    ],

    quranReferences: [String],
    hadithReferences: [String],

    sources: {
      type: [sourceSchema],
      default: [],
    },

    videoUrl: String,
    videoTitle: String,
    videoChannel: String,

    keywords: [String],

    status: {
      type: String,
      enum: [...CONTENT_STATUSES],
      default: "under_review" satisfies ContentStatus,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

companionSchema.index({
  nameArabic: "text",
  nameEnglish: "text",
  fullName: "text",
  biography: "text",
  keywords: "text",
});

companionSchema.index({ gender: 1, status: 1 });
companionSchema.index({ categories: 1, status: 1 });

const Companion = mongoose.model<ICompanion>("Companion", companionSchema);

export default Companion;
