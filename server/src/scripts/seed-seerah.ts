import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import path from "node:path";

import SeerahPeriod from "../modules/seerah/models/seerah-period.model.js";
import SeerahEvent from "../modules/seerah/models/seerah-event.model.js";
import type { ContentStatus } from "../shared/content-status.js";

const dataDirectory = path.resolve(process.cwd(), "src/data");

type PeriodSeed = {
  titleArabic: string;
  titleEnglish: string;
  slug: string;
  description: string;
  order: number;
  startLabel?: string;
  endLabel?: string;
  coverImage?: string | null;
  videoUrl?: string;
  videoTitle?: string;
  videoChannel?: string;
  videoStartSeconds?: number;
  status: ContentStatus;
};

type EventSeed = {
  slug: string;
  periodSlug: string;
  titleArabic: string;
  titleEnglish: string;
  summary: string;
  contentArabic: string;
  order: number;
  dateLabel?: string;
  dateHijri?: string;
  dateGregorian?: string;
  dateCertainty: string;
  location?: string;
  characters?: string[];
  relatedTexts?: Array<{
    type: "quran" | "hadith";
    referenceId: string | null;
    referenceLabel: string;
  }>;
  sources: Array<{
    title: string;
    author?: string;
    sourceType: string;
    volume?: string;
    page?: string;
    chapter?: string;
    sourceUrl?: string;
    notes?: string;
  }>;
  lessons?: string[];
  keywords?: string[];
  status: ContentStatus;
  reviewedBy?: string;
  reviewNotes?: string;
};

async function readJson<T>(fileName: string): Promise<T> {
  const filePath = path.join(dataDirectory, fileName);
  const content = await readFile(filePath, "utf-8");

  return JSON.parse(content) as T;
}

function validateUniqueSlugs<T extends { slug: string }>(
  records: T[],
  label: string,
) {
  const slugs = records.map((record) => record.slug);

  if (new Set(slugs).size !== slugs.length) {
    throw new Error(`Duplicate slug found in ${label}.`);
  }
}

function validateYouTubeUrl(url: string) {
  if (!url) return;

  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Invalid YouTube URL: ${url}`);
  }

  const allowedHosts = [
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "youtu.be",
    "www.youtube-nocookie.com",
  ];

  if (!allowedHosts.includes(parsed.hostname)) {
    throw new Error(`URL is not a recognized YouTube URL: ${url}`);
  }
}

async function seedSeerah() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      "MongoDB connection string is missing. Check your .env file.",
    );
  }

  await mongoose.connect(mongoUri, { dbName: "mishkat" });
  console.log("MongoDB connected.");

  const periods = await readJson<PeriodSeed[]>("seerah-periods.json");

  const events = await readJson<EventSeed[]>("seerah-events.json");

  validateUniqueSlugs(periods, "seerah-periods.json");
  validateUniqueSlugs(events, "seerah-events.json");

  const periodMap = new Map<string, mongoose.Types.ObjectId>();

  // 1. Seed periods
  for (const period of periods) {
    validateYouTubeUrl(period.videoUrl || "");

    const { status, ...periodData } = period;

    const savedPeriod = await SeerahPeriod.findOneAndUpdate(
      { slug: period.slug },
      {
        $set: periodData,
        $setOnInsert: { status },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    periodMap.set(period.slug, savedPeriod._id as mongoose.Types.ObjectId);
  }

  // 2. Seed events
  for (const event of events) {
    const periodId = periodMap.get(event.periodSlug);

    if (!periodId) {
      throw new Error(
        `Period not found for event "${event.slug}": ${event.periodSlug}`,
      );
    }

    if (!event.sources || event.sources.length === 0) {
      throw new Error(`Event "${event.slug}" must have at least one source.`);
    }

    const { periodSlug, status, ...eventData } = event;

    await SeerahEvent.findOneAndUpdate(
      { slug: event.slug },
      {
        $set: {
          ...eventData,
          period: periodId,
        },
        $setOnInsert: {
          status,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  console.log(`Seerah events seeded: ${events.length}`);
  console.log("Seerah seed completed successfully.");
}

seedSeerah()
  .catch((error) => {
    console.error("Seerah seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
