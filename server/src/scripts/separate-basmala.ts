import mongoose from "mongoose";
import { env } from "../config/env.js";
import Ayah from "../modules/quran/models/ayah.model.js";

const BASMALA_VARIANTS = [
  "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
  "بِّسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
];

// Keep true for the first run to inspect the affected records.
const DRY_RUN = false;

const separateBasmala = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: "mishkat",
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected");

    const firstAyahs = await Ayah.find({
      surahNumber: { $nin: [1, 9] },
      ayahNumber: 1,
    })
      .select("surahNumber ayahNumber textUthmani")
      .sort({ surahNumber: 1 })
      .lean();

    const operations = [];
    const skipped: {
      surahNumber: number;
      textUthmani: string;
    }[] = [];

    for (const ayah of firstAyahs) {
      const originalText = ayah.textUthmani.trimStart();

      const basmala = BASMALA_VARIANTS.find((variant) =>
        originalText.startsWith(variant),
      );

      if (!basmala) {
        skipped.push({
          surahNumber: ayah.surahNumber,
          textUthmani: ayah.textUthmani,
        });
        continue;
      }

      const remainingText = originalText.slice(basmala.length).trimStart();

      if (!remainingText) {
        skipped.push({
          surahNumber: ayah.surahNumber,
          textUthmani: ayah.textUthmani,
        });
        continue;
      }

      operations.push({
        updateOne: {
          filter: {
            surahNumber: ayah.surahNumber,
            ayahNumber: 1,
            textUthmani: ayah.textUthmani,
          },
          update: {
            $set: {
              textUthmani: remainingText,
            },
          },
        },
      });
    }

    console.log("Matching ayahs:", operations.length);
    console.log("Skipped surahs:", skipped);

    if (DRY_RUN) {
      console.log("DRY RUN: No database changes were made.");
      return;
    }

    if (operations.length > 0) {
      const result = await Ayah.bulkWrite(operations);

      console.log("Modified ayahs:", result.modifiedCount);
    }

    console.log("Basmala separation completed.");
  } catch (error) {
    console.error("Basmala migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

separateBasmala();
