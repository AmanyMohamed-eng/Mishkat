import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { searchableArabic } from "../utils/arabic.js";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import Ayah from "../modules/quran/models/ayah.model.js";

interface QuranAyah {
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
  sajda: boolean;
}

const EXPECTED_SURAHS = 114;
const EXPECTED_AYAHS = 6236;
const BATCH_SIZE = 500;

const parseQuranFile = (content: string): QuranAyah[] => {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/);
  const ayahs: QuranAyah[] = [];

  for (const [index, line] of lines.entries()) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith("#")) {
      continue;
    }

    const parts = trimmedLine.split("|");

    if (parts.length !== 3) {
      throw new Error(`Invalid format at line ${index + 1}`);
    }

    const surahNumber = Number(parts[0]);
    const ayahNumber = Number(parts[1]);
    let textUthmani = parts[2] ?? "";
    if (ayahNumber === 1 && surahNumber !== 1 && surahNumber !== 9) {
      textUthmani = textUthmani.replace(/^(\S+\s+){4}/, "");
    }

    if (
      !Number.isInteger(surahNumber) ||
      surahNumber < 1 ||
      surahNumber > 114 ||
      !Number.isInteger(ayahNumber) ||
      ayahNumber < 1 ||
      !textUthmani
    ) {
      throw new Error(`Invalid Quran data at line ${index + 1}`);
    }

    ayahs.push({
      surahNumber,
      ayahNumber,
      textUthmani,
      sajda: false,
    });
  }

  return ayahs;
};

const validateQuranData = (ayahs: QuranAyah[]): void => {
  const surahNumbers = new Set<number>();
  const lastAyahBySurah = new Map<number, number>();

  for (const ayah of ayahs) {
    const previousAyah = lastAyahBySurah.get(ayah.surahNumber) ?? 0;

    if (ayah.ayahNumber !== previousAyah + 1) {
      throw new Error(
        `Invalid sequence in Surah ${ayah.surahNumber}, Ayah ${ayah.ayahNumber}`,
      );
    }

    lastAyahBySurah.set(ayah.surahNumber, ayah.ayahNumber);
    surahNumbers.add(ayah.surahNumber);
  }

  if (ayahs.length !== EXPECTED_AYAHS) {
    throw new Error(`Expected ${EXPECTED_AYAHS} ayahs, found ${ayahs.length}`);
  }

  if (surahNumbers.size !== EXPECTED_SURAHS) {
    throw new Error(
      `Expected ${EXPECTED_SURAHS} surahs, found ${surahNumbers.size}`,
    );
  }

  for (let number = 1; number <= EXPECTED_SURAHS; number++) {
    if (!surahNumbers.has(number)) {
      throw new Error(`Missing Surah ${number}`);
    }
  }
};

const seedQuran = async (): Promise<void> => {
  try {
    const filePath = resolve("src/data/quran-uthmani.txt");
    const content = await readFile(filePath, "utf-8");

    console.log("Reading Quran file...");

    const ayahs = parseQuranFile(content);

    console.log(`Found ${ayahs.length} ayahs.`);
    console.log("Validating Quran data...");

    validateQuranData(ayahs);

    console.log("Validation successful.");
    await connectDatabase();

    console.log("Importing Quran data...");

    for (let start = 0; start < ayahs.length; start += BATCH_SIZE) {
      const batch = ayahs.slice(start, start + BATCH_SIZE);

      const operations = batch.map((ayah) => ({
        updateOne: {
          filter: {
            surahNumber: ayah.surahNumber,
            ayahNumber: ayah.ayahNumber,
          },
          update: {
            $set: { textUthmani: ayah.textUthmani, textSimple: searchableArabic(ayah.textUthmani) },
            $setOnInsert: { sajda: false },
          },
          upsert: true,
        },
      }));

      await Ayah.bulkWrite(operations, { ordered: true });

      console.log(
        `Processed ${Math.min(start + batch.length, ayahs.length)} / ${ayahs.length}`,
      );
    }

    const databaseCount = await Ayah.countDocuments();

    console.log("Quran import completed.");
    console.log(`Total ayahs in database: ${databaseCount}`);
  } catch (error) {
    console.error("Quran import failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedQuran();
