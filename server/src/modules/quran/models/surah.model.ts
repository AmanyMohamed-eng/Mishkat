import { Schema, model } from "mongoose";

export type RevelationType = "Meccan" | "Medinan";

export interface ISurah {
  surahNumber: number;
  nameArabic: string;
  nameEnglish: string;
  revelationType: RevelationType;
  totalAyahs: number;
  revelationOrder: number;
  hasBasmala: boolean;
}

const surahSchema = new Schema<ISurah>(
  {
    surahNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 114,
    },
    nameArabic: { type: String, required: true, trim: true },
    nameEnglish: { type: String, required: true, trim: true },
    revelationType: {
      type: String,
      enum: ["Meccan", "Medinan"],
      required: true,
    },
    totalAyahs: {
      type: Number,
      required: true,
      min: 1,
      max: 286,
    },
    revelationOrder: {
      type: Number,
      required: true,
      min: 1,
      max: 114,
    },
    hasBasmala: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true, versionKey: false },
);

const Surah = model<ISurah>("Surah", surahSchema);

export default Surah;
