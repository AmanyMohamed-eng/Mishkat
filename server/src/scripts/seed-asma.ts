import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import AsmaName, {
  type IAsmaName,
} from "../modules/asma-ul-husna/models/name.model.js";

import { env } from "../config/env.js";

const dataUrl = new URL("../data/asma-al-husna.seed.json", import.meta.url);

const loadNames = async (): Promise<IAsmaName[]> => {
  const filePath = fileURLToPath(dataUrl);

  const content = await readFile(filePath, "utf8");

  const data: unknown = JSON.parse(content);

  if (!Array.isArray(data)) {
    throw new Error("Seed file must contain an array");
  }

  return data as IAsmaName[];
};

const validateNames = (names: IAsmaName[]): void => {
  if (names.length !== 99) {
    throw new Error(`Expected 99 names, received ${names.length}`);
  }

  const orders = new Set<number>();
  const arabicNames = new Set<string>();

  for (const item of names) {
    if (!Number.isInteger(item.order) || item.order < 1 || item.order > 99) {
      throw new Error(`Invalid order: ${item.order}`);
    }

    if (orders.has(item.order)) {
      throw new Error(`Duplicate order: ${item.order}`);
    }

    orders.add(item.order);

    const normalizedName = item.nameArabic?.trim();

    if (!normalizedName) {
      throw new Error(`Missing Arabic name at order ${item.order}`);
    }

    if (arabicNames.has(normalizedName)) {
      throw new Error(`Duplicate Arabic name: ${normalizedName}`);
    }

    arabicNames.add(normalizedName);

    if (
      !item.transliteration?.trim() ||
      !item.meaning?.trim() ||
      !item.explanation?.trim()
    ) {
      throw new Error(`Incomplete content at order ${item.order}`);
    }

    if (!Array.isArray(item.references) || item.references.length === 0) {
      throw new Error(`Missing references at order ${item.order}`);
    }

    if (item.video !== undefined && item.video !== null) {
      const validYoutubeUrl = /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//;

      if (
        !item.video.title?.trim() ||
        !item.video.speaker?.trim() ||
        item.video.source !== "youtube" ||
        !validYoutubeUrl.test(item.video.url)
      ) {
        throw new Error(`Invalid video data at order ${item.order}`);
      }
    }
  }

  for (let order = 1; order <= 99; order++) {
    if (!orders.has(order)) {
      throw new Error(`Missing order: ${order}`);
    }
  }
};

const seedAsma = async (): Promise<void> => {
  try {
    const names = await loadNames();

    validateNames(names);

    await mongoose.connect(env.MONGODB_URI, { dbName: "mishkat" });

    console.log("MongoDB connected");

    const operations = names.map((item) => ({
      updateOne: {
        filter: {
          order: item.order,
        },

        update: {
          $set: {
            nameArabic: item.nameArabic,
            transliteration: item.transliteration,
            meaning: item.meaning,
            explanation: item.explanation,
            references: item.references,
            video: item.video ?? null,
          },

          $setOnInsert: {
            status: item.status ?? "draft",
          },
        },

        upsert: true,
      },
    }));
    const result = await AsmaName.bulkWrite(operations, { ordered: true });

    const videosCount = names.filter(
      (item) => item.video !== null && item.video !== undefined,
    ).length;

    console.log("Asma seed completed");

    console.log({
      total: names.length,
      inserted: result.upsertedCount,
      updated: result.modifiedCount,
      matched: result.matchedCount,
      videos: videosCount,
      withoutVideos: names.length - videosCount,
    });
  } catch (error) {
    console.error("Asma seed failed:", error);

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

await seedAsma();
