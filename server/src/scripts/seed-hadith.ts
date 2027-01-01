import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import path from "node:path";

import Hadith from "../modules/hadith/models/hadith.model.js";
import HadithCategory from "../modules/hadith/models/hadith-category.model.js";
import HadithBook from "../modules/hadith/models/hadith-book.model.js";
import type { ContentStatus } from "../shared/content-status.js";

const dataDirectory = path.resolve(process.cwd(), "src/data");

async function readJson<T>(fileName: string): Promise<T> {
  const filePath = path.join(dataDirectory, fileName);
  const content = await readFile(filePath, "utf-8");

  return JSON.parse(content) as T;
}

type CategorySeed = {
  nameArabic: string;
  nameEnglish: string;
  slug: string;
  description: string;
  order: number;
  status: ContentStatus;
};

type BookSeed = {
  nameArabic: string;
  nameEnglish: string;
  author: string;
  slug: string;
  description: string;
  sourceUrl: string;
  order: number;
  status: ContentStatus;
};

type HadithSeed = {
  slug: string;
  title: string;
  textArabic: string;
  textEnglish?: string;
  hadithType: "nabawi" | "qudsi";
  categorySlug: string;
  primaryNarrator: string;
  primaryGrade: string;
  narrations: Array<{
    bookSlug: string;
    hadithNumber: string;
    chapter?: string;
    narrator: string;
    grade: string;
    gradingScholar?: string;
    sourceUrl?: string;
    wording?: string;
  }>;
  explanation?: string;
  benefits?: string[];
  relatedTopics?: string[];
  occasion?: string;
  keywords?: string[];
  order: number;
  reviewedBy?: string;
  reviewNotes?: string;
  status: ContentStatus;
};

async function seedHadith() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      "MongoDB connection string is missing. Check your .env file.",
    );
  }

  await mongoose.connect(mongoUri, { dbName: "mishkat" });
  console.log("MongoDB connected.");

  const categories = await readJson<CategorySeed[]>("hadith-categories.json");

  const books = await readJson<BookSeed[]>("hadith-books.json");

  const hadiths = await readJson<HadithSeed[]>("hadith.json");

  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  const bookMap = new Map<string, mongoose.Types.ObjectId>();

  // Seed categories
  for (const category of categories) {
    const { status, ...categoryData } = category;

    const savedCategory = await HadithCategory.findOneAndUpdate(
      { slug: category.slug },
      {
        $set: categoryData,
        $setOnInsert: { status },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      },
    );

    categoryMap.set(
      category.slug,
      savedCategory._id as mongoose.Types.ObjectId,
    );
  }

  // Seed books
  for (const book of books) {
    const { status, ...bookData } = book;

    const savedBook = await HadithBook.findOneAndUpdate(
      { slug: book.slug },
      {
        $set: bookData,
        $setOnInsert: { status },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      },
    );

    bookMap.set(book.slug, savedBook._id as mongoose.Types.ObjectId);
  }

  // Seed hadith records
  for (const hadith of hadiths) {
    const categoryId = categoryMap.get(hadith.categorySlug);

    if (!categoryId) {
      throw new Error(`Category not found: ${hadith.categorySlug}`);
    }

    if (!hadith.narrations || hadith.narrations.length === 0) {
      throw new Error(
        `Hadith "${hadith.slug}" must have at least one narration.`,
      );
    }

    const narrations = hadith.narrations.map((narration) => {
      const bookId = bookMap.get(narration.bookSlug);

      if (!bookId) {
        throw new Error(`Book not found: ${narration.bookSlug}`);
      }

      const { bookSlug, ...narrationData } = narration;

      return {
        ...narrationData,
        book: bookId,
      };
    });

    const {
      categorySlug,
      narrations: originalNarrations,
      status,
      ...hadithData
    } = hadith;

   await Hadith.findOneAndUpdate(
     { slug: hadith.slug },
     {
       $set: {
         ...hadithData,
         category: categoryId,
         narrations,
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

  console.log(`Hadith records seeded: ${hadiths.length}`);
  console.log("Hadith seed completed successfully.");
}

seedHadith()
  .catch((error) => {
    console.error("Hadith seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
