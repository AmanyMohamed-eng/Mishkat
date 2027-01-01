import mongoose from "mongoose";
import Surah from "../modules/quran/models/surah.model.js";
import { env } from "../config/env.js";
import quranData from "../data/quran-data.json" with { type: "json" };

const surahs = quranData as any[];

const seedSurahs = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: "mishkat",
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected");

    if (surahs.length !== 114) {
      throw new Error(`Expected 114 surahs, found ${surahs.length}`);
    }

    
await Surah.bulkWrite(
  surahs.map((surah) => ({
    updateOne: {
      filter: { surahNumber: surah.surahNumber },
      update: {
        $set: {
          ...surah,
          hasBasmala: surah.surahNumber !== 1 && surah.surahNumber !== 9,
        },
      },
      upsert: true,
    },
  })),
);

    console.log(`Successfully seeded ${await Surah.countDocuments()} surahs`);
  } catch (error) {
    console.error("Surah seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedSurahs();
