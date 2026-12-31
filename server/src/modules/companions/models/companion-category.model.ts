import mongoose, { Schema } from "mongoose";

export interface ICompanionCategory extends mongoose.Document {
  nameArabic: string;
  nameEnglish: string;
  slug: string;
  description: string;
  order: number;
  status: "draft" | "published" | "archived";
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
      enum: ["draft", "published", "archived"],
      default: "draft",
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
