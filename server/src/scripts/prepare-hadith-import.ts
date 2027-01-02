import "dotenv/config";
import mongoose from "mongoose";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

type SourceNarration = {
  bookSlug: string;
  hadithNumber: string;
  chapter?: string;
  narrator?: string;
  grade?: string;
  gradingScholar?: string;
  sourceUrl?: string;
  wording?: string;
};

type SourceHadith = {
  slug: string;
  title: string;
  textArabic: string;
  textEnglish?: string;
  hadithType: "nabawi" | "qudsi";
  categorySlug: string;
  primaryNarrator: string;
  primaryGrade: string;
  narrations: SourceNarration[];
  explanation?: string;
  benefits?: string[];
  relatedTopics?: string[];
  occasion?: string;
  keywords?: string[];
  order: number;
  reviewedBy?: string;
  reviewNotes?: string;
  status?: string;
};

const allowedGrades = new Set(["sahih", "hasan", "daif", "mawdu", "unknown"]);
const validStatuses = new Set(["draft", "published", "archived"]);
const here = path.dirname(fileURLToPath(import.meta.url));
const sourcePath = path.resolve(here, "../data/hadith.json");
const outputPath = path.resolve(here, "../../hadiths-ready.json");

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing from server/.env");

  await mongoose.connect(uri, { dbName: "mishkat" });
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database");

  const [books, categories, existing, raw] = await Promise.all([
    db.collection("hadithbooks").find({}, { projection: { slug: 1 } }).toArray(),
    db.collection("hadithcategories").find({}, { projection: { slug: 1 } }).toArray(),
    db.collection("hadiths").find({}, { projection: { slug: 1 } }).toArray(),
    readFile(sourcePath, "utf8"),
  ]);

  const bookIds = new Map(books.map((x) => [String(x.slug), String(x._id)]));
  const categoryIds = new Map(categories.map((x) => [String(x.slug), String(x._id)]));
  const existingSlugs = new Set(existing.map((x) => String(x.slug)));
  const source = JSON.parse(raw) as SourceHadith[];
  const missing: string[] = [];
  const output: Record<string, unknown>[] = [];
  let incomplete = 0;
  let skippedExisting = 0;

  for (const item of source) {
    if (existingSlugs.has(item.slug)) {
      skippedExisting++;
      continue;
    }

    const categoryId = categoryIds.get(item.categorySlug);
    if (!categoryId) {
      missing.push(`category: ${item.categorySlug} (hadith: ${item.slug})`);
      continue;
    }

    const narrations = item.narrations.map((n) => {
      const bookId = bookIds.get(n.bookSlug);
      if (!bookId) {
        missing.push(`book: ${n.bookSlug} (hadith: ${item.slug})`);
        return null;
      }
      return {
        book: { $oid: bookId },
        hadithNumber: String(n.hadithNumber),
        chapter: n.chapter ?? "",
        narrator: n.narrator ?? "",
        grade: allowedGrades.has(n.grade ?? "") ? n.grade : "unknown",
        gradingScholar: n.gradingScholar ?? "",
        sourceUrl: n.sourceUrl ?? "",
        wording: n.wording ?? "",
      };
    });

    if (narrations.some((n) => n === null)) continue;
    const textLooksIncomplete = /\.\.\.|…|\[نص الحديث/i.test(item.textArabic);
    const isIncomplete = textLooksIncomplete || !item.textArabic?.trim();
    if (isIncomplete) incomplete++;

    const requestedStatus = item.status ?? "draft";
    const status = !isIncomplete && requestedStatus === "published"
      ? "published"
      : validStatuses.has(requestedStatus) && requestedStatus === "archived"
        ? "archived"
        : "draft";

    output.push({
      slug: item.slug,
      title: item.title,
      textArabic: item.textArabic,
      textEnglish: item.textEnglish ?? "",
      hadithType: item.hadithType,
      category: { $oid: categoryId },
      primaryNarrator: item.primaryNarrator,
      primaryGrade: allowedGrades.has(item.primaryGrade) ? item.primaryGrade : "unknown",
      narrations,
      explanation: item.explanation ?? "",
      benefits: item.benefits ?? [],
      relatedTopics: item.relatedTopics ?? [],
      occasion: item.occasion ?? "",
      keywords: item.keywords ?? [],
      order: item.order,
      reviewedBy: item.reviewedBy ?? "",
      reviewNotes: item.reviewNotes ?? "",
      status,
    });
  }

  if (missing.length) {
    throw new Error("Missing database references:\n" + missing.join("\n"));
  }

  await writeFile(outputPath, JSON.stringify(output, null, 2), "utf8");
  console.log("Hadith import file prepared successfully.");
  console.log(`Source records: ${source.length}`);
  console.log(`New records in file: ${output.length}`);
  console.log(`Skipped existing slugs: ${skippedExisting}`);
  console.log(`Incomplete texts forced to draft: ${incomplete}`);
  console.log(`Output: ${outputPath}`);
}

main()
  .catch((error) => {
    console.error("Could not prepare hadith import:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
