import mongoose, { Schema } from "mongoose";

export interface ICompanionEvent extends mongoose.Document {
  titleArabic: string;
  titleEnglish: string;
  slug: string;

  description: string;
  dateLabel?: string;
  dateCertainty: "established" | "approximate" | "disputed" | "unknown";

  companions: mongoose.Types.ObjectId[];
  seerahEventSlug?: string;

  sources: {
    title: string;
    author?: string;
    sourceUrl?: string;
    notes?: string;
  }[];

  order: number;
  status: "draft" | "under_review" | "approved" | "published";
}

const companionEventSchema = new Schema<ICompanionEvent>(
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
    },

    description: {
      type: String,
      required: true,
    },

    dateLabel: String,

    dateCertainty: {
      type: String,
      enum: ["established", "approximate", "disputed", "unknown"],
      default: "unknown",
    },

    companions: [
      {
        type: Schema.Types.ObjectId,
        ref: "Companion",
      },
    ],

    seerahEventSlug: {
      type: String,
      trim: true,
    },

    sources: [
      {
        title: { type: String, required: true },
        author: String,
        sourceUrl: String,
        notes: String,
      },
    ],

    order: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "under_review", "approved", "published"],
      default: "under_review",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

companionEventSchema.index({ companions: 1, order: 1 });
companionEventSchema.index({ status: 1, order: 1 });

const CompanionEvent = mongoose.model<ICompanionEvent>(
  "CompanionEvent",
  companionEventSchema,
);

export default CompanionEvent;
