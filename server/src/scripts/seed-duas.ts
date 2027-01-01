import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import Dua from "../modules/duas/models/dua.model.js";
import DuaCategory from "../modules/duas/models/dua-category.model.js";
import type { ContentStatus } from "../shared/content-status.js";

type SeedCategory = {
  nameArabic: string;
  nameEnglish: string;
  slug: string;
  description?: string;
  order: number;
  status: ContentStatus;
};

type SeedDua = {
  title: string;
  categorySlug: string;
  textArabic: string;
  translation?: string;
  transliteration?: string;
  sourceType: "quran" | "hadith";
  source: {
    book: string;
    reference: string;
    narrator?: string;
    hadithGrade: "sahih" | "hasan" | "daif" | "not_applicable";
    sourceUrl?: string;
  };
  repeatCount?: number;
  occasion?: string;
  notes?: string;
  order: number;
  status: ContentStatus;
};

type SeedData = {
  categories: SeedCategory[];
  duas: SeedDua[];
};

const validateSeedData = (data: SeedData) => {
  if (!Array.isArray(data.categories) || !Array.isArray(data.duas)) {
    throw new Error("Invalid duas.json structure.");
  }

  const slugs = new Set<string>();

  for (const category of data.categories) {
    if (!category.slug || !category.nameArabic || !category.nameEnglish) {
      throw new Error("Category is missing required fields.");
    }

    if (slugs.has(category.slug)) {
      throw new Error(`Duplicate category slug: ${category.slug}`);
    }

    slugs.add(category.slug);
  }

  const duaKeys = new Set<string>();

  for (const dua of data.duas) {
    if (
      !dua.title ||
      !dua.textArabic ||
      !dua.source?.book ||
      !dua.source?.reference
    ) {
      throw new Error(`Invalid dua: ${dua.title || "Unknown"}`);
    }

    if (!slugs.has(dua.categorySlug)) {
      throw new Error(
        `Category "${dua.categorySlug}" not found for "${dua.title}".`,
      );
    }

    if (
      dua.sourceType === "quran" &&
      dua.source.hadithGrade !== "not_applicable"
    ) {
      throw new Error(`Quranic dua has invalid hadithGrade: ${dua.title}`);
    }

    if (
      dua.sourceType === "hadith" &&
      dua.source.hadithGrade === "not_applicable"
    ) {
      throw new Error(`Hadith dua must have a grade: ${dua.title}`);
    }

    const key = `${dua.categorySlug}:${dua.order}`;

    if (duaKeys.has(key)) {
      throw new Error(`Duplicate dua order: ${key}`);
    }

    duaKeys.add(key);
  }
};

const seedDuas = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing from .env");
  }

  const filePath = join(process.cwd(), "src", "data", "duas.json");

  const fileContent = await readFile(filePath, "utf-8");
  const seedData = JSON.parse(fileContent) as SeedData;

  validateSeedData(seedData);

  await mongoose.connect(mongoUri, { dbName: "mishkat" });

  console.log("MongoDB connected successfully.");

  try {
    // 1. Insert or update categories.
   for (const category of seedData.categories) {
     const { status, ...categoryData } = category;

     await DuaCategory.updateOne(
       { slug: category.slug },
       {
         $set: categoryData,
         $setOnInsert: { status },
       },
       {
         upsert: true,
         runValidators: true,
       },
     );
   }

    console.log(`${seedData.categories.length} categories processed.`);

    // 2. Retrieve category IDs.
    const categories = await DuaCategory.find({
      slug: {
        $in: seedData.categories.map((category) => category.slug),
      },
    })
      .select("_id slug")
      .lean();

    const categoryMap = new Map(
      categories.map((category) => [category.slug, category._id]),
    );

    // 3. Prepare dua operations.
    const operations = seedData.duas.map((dua) => {
      const categoryId = categoryMap.get(dua.categorySlug);

      if (!categoryId) {
        throw new Error(`Category not found: ${dua.categorySlug}`);
      }

      const { categorySlug, status, ...duaData } = dua;

      return {
        updateOne: {
          filter: {
            category: categoryId,
            order: dua.order,
          },
          update: {
            $set: {
              ...duaData,
              category: categoryId,
            },
            $setOnInsert: {
              status,
            },
          },
          upsert: true,
        },
      };
    });

    // 4. Insert or update duas.
    if (operations.length > 0) {
      const result = await Dua.bulkWrite(operations as any, { ordered: true });

      console.log("Duas seed completed.");
      console.log("Matched:", result.matchedCount);
      console.log("Modified:", result.modifiedCount);
      console.log("Inserted:", result.upsertedCount);
    }

    console.log(`Total duas processed: ${seedData.duas.length}`);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  }
};

seedDuas().catch((error) => {
  console.error("Duas seed failed:", error);
  process.exitCode = 1;
});
