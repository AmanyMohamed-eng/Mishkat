import "dotenv/config";
import mongoose, { Types } from "mongoose";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import Companion from "../modules/companions/models/companion.model.js";
import CompanionCategory from "../modules/companions/models/companion-category.model.js";
import type { ContentStatus } from "../shared/content-status.js";

const currentDir = dirname(fileURLToPath(import.meta.url));

type CategoryInput = {
  nameArabic: string;
  nameEnglish: string;
  slug: string;
  description: string;
  order: number;
  status: ContentStatus;
};

type CompanionInput = {
  slug: string;
  nameArabic: string;
  nameEnglish: string;
  fullName: string;
  categorySlugs?: string[];
  relatedCharacterSlugs?: string[];
  sources?: Array<Record<string, unknown>>;
  status?: ContentStatus;
  [key: string]: unknown;
};

async function readJson<T>(filePath: string): Promise<T> {
  const content = await readFile(filePath, "utf-8");
  return JSON.parse(content) as T;
}

async function seedCompanions() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI or MONGO_URI is missing in environment variables.",
    );
  }

  await mongoose.connect(mongoUri, { dbName: "mishkat" });
  console.log("Connected to MongoDB.");

  try {
    const categoriesPath = resolve(
      currentDir,
      "../data/companions/categories.json",
    );

   const companionsPart01Path = resolve(
     currentDir,
     "../data/companions/companions-part-01.json",
   );

   const companionsPart02Path = resolve(
     currentDir,
     "../data/companions/companions-part-02.json",
   );

   const companionsPart03Path = resolve(
     currentDir,
     "../data/companions/companions-part-03.json",
   );

   const companionsPart04Path = resolve(
     currentDir,
     "../data/companions/companions-part-04.json",
   );

   const [part01, part02, part03, part04] = await Promise.all([
     readJson<CompanionInput[]>(companionsPart01Path),
     readJson<CompanionInput[]>(companionsPart02Path),
     readJson<CompanionInput[]>(companionsPart03Path),
     readJson<CompanionInput[]>(companionsPart04Path),
   ]);

   const companions = [...part01, ...part02, ...part03, ...part04];

   const uniqueSlugs = new Set(companions.map((item) => item.slug));

   if (uniqueSlugs.size !== companions.length) {
     throw new Error("Duplicate companion slugs found across data files.");
   }

    const categories = await readJson<CategoryInput[]>(categoriesPath);

    const categoryIds = new Map<string, Types.ObjectId>();
    const companionIds = new Map<string, Types.ObjectId>();

    let categoriesInserted = 0;
    let categoriesUpdated = 0;
    let companionsInserted = 0;
    let companionsUpdated = 0;

    // 1. Seed categories
    for (const category of categories) {
      const existing = await CompanionCategory.findOne({
        slug: category.slug,
      }).select("_id");

     const { status, ...categoryData } = category;

     const savedCategory = await CompanionCategory.findOneAndUpdate(
       { slug: category.slug },
       {
         $set: categoryData,
         $setOnInsert: { status },
       },
       {
         upsert: true,
         new: true,
         runValidators: true,
         setDefaultsOnInsert: true,
       },
     );

      if (!savedCategory) {
        throw new Error(`Could not save category: ${category.slug}`);
      }

      categoryIds.set(category.slug, savedCategory._id as Types.ObjectId);

      if (existing) {
        categoriesUpdated++;
      } else {
        categoriesInserted++;
      }
    }

    // 2. Validate all references and save companions
    for (const companion of companions) {
      if (!Array.isArray(companion.sources) || companion.sources.length === 0) {
        throw new Error(
          `Companion "${companion.slug}" must have at least one source.`,
        );
      }

      const categorySlugs = companion.categorySlugs ?? [];
      const categoryObjectIds: Types.ObjectId[] = [];

      for (const categorySlug of categorySlugs) {
        const categoryId = categoryIds.get(categorySlug);

        if (!categoryId) {
          throw new Error(
            `Unknown category "${categorySlug}" in companion "${companion.slug}".`,
          );
        }

        categoryObjectIds.push(categoryId);
      }

     const {
       categorySlugs: _categorySlugs,
       relatedCharacterSlugs: _relatedCharacterSlugs,
       father: _f,
       mother: _m,
       spouses: _s,
       children: _c,
       status,
       ...companionData
     } = companion;

      const existing = await Companion.findOne({
        slug: companion.slug,
      }).select("_id");

      const savedCompanion = await Companion.findOneAndUpdate(
        { slug: companion.slug },
        {
          $set: {
            ...companionData,
            categories: categoryObjectIds,
          },
          $setOnInsert: {
            status: status ?? "under_review",
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );

      if (!savedCompanion) {
        throw new Error(`Could not save companion: ${companion.slug}`);
      }

      companionIds.set(companion.slug, savedCompanion._id as Types.ObjectId);

      if (existing) {
        companionsUpdated++;
      } else {
        companionsInserted++;
      }
    }

    // 3. Resolve relationships after all companions exist
    let relationshipsUpdated = 0;

    for (const companion of companions) {
      const relatedSlugs = companion.relatedCharacterSlugs ?? [];
      const relatedIds: Types.ObjectId[] = [];

      for (const relatedSlug of relatedSlugs) {
        const relatedId = companionIds.get(relatedSlug.replace("abu-bakr-al-siddiq", "abu-bakr-as-siddiq"));

        if (!relatedId) {
          console.warn(`Skipped missing relation: ${companion.slug} -> ${relatedSlug}`);
          continue;
        }

        relatedIds.push(relatedId);
      }

      await Companion.updateOne(
        { slug: companion.slug },
        {
          $set: {
            relatedCharacters: relatedIds,
          },
        },
        { runValidators: true },
      );

      relationshipsUpdated++;
    }

    console.log("\nCompanions seed completed successfully.");
    console.table({
      categoriesInserted,
      categoriesUpdated,
      companionsInserted,
      companionsUpdated,
      relationshipsUpdated,
    });
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
}

seedCompanions().catch((error) => {
  console.error("Companions seed failed:", error);
  process.exitCode = 1;
});
