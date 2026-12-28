import { Schema, model } from "mongoose";

export type ContentStatus = "draft" | "review" | "published";

export interface ITafsir {
  sourceKey: string;
  surahNumber: number;
  ayahNumber: number;
  ayahNumbers: number[];
  sourceName: string;
  author: string;
  text: string;
  status: ContentStatus;
}

const tafsirSchema = new Schema<ITafsir>(
  {
    sourceKey: {
      type: String,
      required: true,
      unique: true,
    },
    surahNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 114,
    },
    ayahNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 286,
    },
    ayahNumbers: {
      type: [Number],
      required: true,
    },
    sourceName: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "review", "published"],
      default: "draft",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

tafsirSchema.index({
  surahNumber: 1,
  ayahNumbers: 1,
  status: 1,
});

const Tafsir = model<ITafsir>("Tafsir", tafsirSchema);

export default Tafsir;
