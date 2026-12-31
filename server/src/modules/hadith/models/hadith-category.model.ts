import mongoose, { Schema, type InferSchemaType } from "mongoose";

const hadithCategorySchema = new Schema(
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
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export type IHadithCategory = InferSchemaType<typeof hadithCategorySchema>;

const HadithCategory = mongoose.model("HadithCategory", hadithCategorySchema);

export default HadithCategory;
