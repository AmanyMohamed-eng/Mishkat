import mongoose from "mongoose";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { env } from "../config/env.js";
import Tafsir from "../modules/quran/models/tafsir.model.js";

type TafsirEntry = {
  text: string;
  ayah_keys?: string[];
};

type RawTafsir = Record<string, TafsirEntry | string>;

const SOURCE_NAME = "جامع البيان عن تأويل آي القرآن";
const AUTHOR = "محمد بن جرير الطبري";

const DRY_RUN = false;
const BATCH_SIZE = 500;

const parseAyahKey = (key: string) => {
  const match = /^(\d{1,3}):(\d{1,3})$/.exec(key);

  if (!match) {
    throw new Error(`Invalid ayah key: ${key}`);
  }

  const surahNumber = Number(match[1]);
  const ayahNumber = Number(match[2]);

  if (
    surahNumber < 1 ||
    surahNumber > 114 ||
    ayahNumber < 1 ||
    ayahNumber > 286
  ) {
    throw new Error(`Invalid ayah numbers: ${key}`);
  }

  return { surahNumber, ayahNumber };
};

const seedTafsir = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: "mishkat",
      serverSelectionTimeoutMS: 30000,
      maxPoolSize: 5,
    });

    console.log("MongoDB connected");

    const filePath = join(
      process.cwd(),
      "src",
      "data",
      "ar-tafsir-al-tabari.json",
    );

    const raw = JSON.parse(readFileSync(filePath, "utf-8")) as RawTafsir;

    const entries = Object.entries(raw).filter(
      (item): item is [string, TafsirEntry] => typeof item[1] !== "string",
    );

    const coveredAyahs = new Set<string>();
    const operations = [];

    for (const [sourceKey, entry] of entries) {
      if (!entry.text || typeof entry.text !== "string") {
        throw new Error(`Missing tafsir text: ${sourceKey}`);
      }

      const { surahNumber, ayahNumber } = parseAyahKey(sourceKey);

      const ayahKeys = entry.ayah_keys ?? [sourceKey];

      if (ayahKeys.length === 0 || ayahKeys[0] !== sourceKey) {
        throw new Error(`Invalid ayah_keys: ${sourceKey}`);
      }

      const ayahNumbers = ayahKeys.map((key) => {
        const parsed = parseAyahKey(key);

        if (parsed.surahNumber !== surahNumber) {
          throw new Error(`Cross-surah reference: ${sourceKey} -> ${key}`);
        }

        if (coveredAyahs.has(key)) {
          throw new Error(`Duplicate ayah coverage: ${key}`);
        }

        coveredAyahs.add(key);

        return parsed.ayahNumber;
      });

      operations.push({
        updateOne: {
          filter: { sourceKey },
          update: {
            $setOnInsert: {
              sourceKey,
              surahNumber,
              ayahNumber,
              ayahNumbers,
              sourceName: SOURCE_NAME,
              author: AUTHOR,
              text: entry.text,
              status: "draft",
            },
          },
          upsert: true,
        },
      });
    }

    const allSourceKeys = Object.keys(raw);

    if (
      entries.length !== 3636 ||
      allSourceKeys.length !== 6236 ||
      coveredAyahs.size !== 6236
    ) {
      throw new Error(
        `Unexpected data totals. Entries: ${entries.length}, ` +
          `Source keys: ${allSourceKeys.length}, ` +
          `Covered ayahs: ${coveredAyahs.size}`,
      );
    }

    for (const key of allSourceKeys) {
      if (!coveredAyahs.has(key)) {
        throw new Error(`Uncovered ayah: ${key}`);
      }

      const value = raw[key];

      if (typeof value === "string") {
        const target = raw[value];

        if (
          !target ||
          typeof target === "string" ||
          !(target.ayah_keys ?? [value]).includes(key)
        ) {
          throw new Error(`Invalid reference: ${key} -> ${value}`);
        }
      }
    }

    console.log("Source entries:", entries.length);
    console.log("Covered ayahs:", coveredAyahs.size);
    console.log("References validated:", 2600);
    console.log("Import records prepared:", operations.length);

    if (DRY_RUN) {
      console.log("DRY RUN: No database changes were made.");
      return;
    }

    await Tafsir.init();

    for (let i = 0; i < operations.length; i += BATCH_SIZE) {
      const batch = operations.slice(i, i + BATCH_SIZE);

      await Tafsir.bulkWrite(batch as any, {
        ordered: true,
      });

      console.log(
        `Processed ${Math.min(i + BATCH_SIZE, operations.length)} / ${operations.length}`,
      );
    }

    const totalImported = await Tafsir.countDocuments({
      sourceName: SOURCE_NAME,
    });

    console.log("Total Tabari records in database:", totalImported);
    console.log("Tafsir import completed successfully");
  } catch (error) {
    console.error("Tafsir import failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedTafsir();
