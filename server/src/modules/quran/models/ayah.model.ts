import { Schema, model } from "mongoose";

export interface IAyah {
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
  textSimple?: string;
  juz?: number;
  hizbQuarter?: number;
  page?: number;
  sajda: boolean;
}

const ayahSchema = new Schema<IAyah>(
  {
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
    textUthmani: {
      type: String,
      required: true,
    },
    textSimple: {
      type: String,
    },
    juz: {
      type: Number,
      min: 1,
      max: 30,
    },
    hizbQuarter: {
      type: Number,
      min: 1,
      max: 240,
    },
    page: {
      type: Number,
      min: 1,
      max: 604,
    },
    sajda: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

ayahSchema.index({ surahNumber: 1, ayahNumber: 1 }, { unique: true });

ayahSchema.index({ juz: 1, page: 1 });

const Ayah = model<IAyah>("Ayah", ayahSchema);

export default Ayah;
