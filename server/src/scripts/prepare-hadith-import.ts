import { mkdir, readFile, writeFile } from "node:fs/promises";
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
  slug: string; title: string; textArabic: string; textEnglish?: string;
  hadithType: "nabawi" | "qudsi"; categorySlug: string;
  primaryNarrator: string; primaryGrade: string; narrations: SourceNarration[];
  explanation?: string; benefits?: string[]; relatedTopics?: string[];
  occasion?: string; keywords?: string[]; order: number;
  reviewedBy?: string; reviewNotes?: string; status?: string;
};

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, "../data");
const refsDir = path.resolve(here, "../../import-reference");
const outputDir = path.resolve(here, "../../imports");
const outputPath = path.join(outputDir, "hadiths.json");
const allowedGrades = new Set(["sahih", "hasan", "daif", "mawdu", "unknown"]);
const validStatuses = new Set(["draft", "published", "archived"]);

function idOf(value: any): string {
  if (typeof value === "string") return value;
  if (value && typeof value.$oid === "string") return value.$oid;
  if (value && typeof value.toString === "function") {
    const result = value.toString();
    if (result !== "[object Object]") return result;
  }
  return "";
}
async function readJson(file: string): Promise<any> {
  return JSON.parse(await readFile(file, "utf8"));
}
async function main() {
  const booksRaw = await readJson(path.join(refsDir, "hadithbooks.json"));
  const categoriesRaw = await readJson(path.join(refsDir, "hadithcategories.json"));
  const source = await readJson(path.join(dataDir, "hadith.json")) as SourceHadith[];
  const existingRaw = await readJson(path.join(refsDir, "existing-hadiths.json")).catch(() => []);
  const books = Array.isArray(booksRaw) ? booksRaw : booksRaw.documents;
  const categories = Array.isArray(categoriesRaw) ? categoriesRaw : categoriesRaw.documents;
  const existing = Array.isArray(existingRaw) ? existingRaw : existingRaw.documents ?? [];
  if (!Array.isArray(books) || !Array.isArray(categories)) {
    throw new Error("Reference exports must be JSON arrays (Atlas Extended JSON export is supported).");
  }
  const bookIds = new Map(books.map((x: any) => [String(x.slug), idOf(x._id)]));
  const categoryIds = new Map(categories.map((x: any) => [String(x.slug), idOf(x._id)]));
  const existingSlugs = new Set(existing.map((x: any) => String(x.slug)));
  const missing: string[] = [];
  const output: Record<string, unknown>[] = [];
  let skippedExisting = 0;
  let forcedDraft = 0;

  for (const item of source) {
    if (existingSlugs.has(item.slug)) { skippedExisting++; continue; }
    const categoryId = categoryIds.get(item.categorySlug);
    if (!categoryId) { missing.push("category " + item.categorySlug + " for " + item.slug); continue; }
    const narrations = item.narrations.map((n) => {
      const bookId = bookIds.get(n.bookSlug);
      if (!bookId) { missing.push("book " + n.bookSlug + " for " + item.slug); return null; }
      return {
        book: { $oid: bookId }, hadithNumber: String(n.hadithNumber),
        chapter: n.chapter ?? "", narrator: n.narrator ?? "",
        grade: allowedGrades.has(n.grade ?? "") ? n.grade : "unknown",
        gradingScholar: n.gradingScholar ?? "", sourceUrl: n.sourceUrl ?? "",
        wording: n.wording ?? "",
      };
    });
    if (narrations.some((n) => n === null)) continue;
    const incomplete = !item.textArabic?.trim() || /\.\.\.|…|\[نص الحديث/i.test(item.textArabic);
    const rawStatus = item.status ?? "draft";
    let status = validStatuses.has(rawStatus) ? rawStatus : "draft";
    if (incomplete || status === "under_review") status = "draft";
    if (status === "draft" && rawStatus !== "draft") forcedDraft++;

    output.push({
      slug: item.slug, title: item.title, textArabic: item.textArabic,
      textEnglish: item.textEnglish ?? "", hadithType: item.hadithType,
      category: { $oid: categoryId }, primaryNarrator: item.primaryNarrator,
      primaryGrade: allowedGrades.has(item.primaryGrade) ? item.primaryGrade : "unknown",
      narrations, explanation: item.explanation ?? "", benefits: item.benefits ?? [],
      relatedTopics: item.relatedTopics ?? [], occasion: item.occasion ?? "",
      keywords: item.keywords ?? [], order: item.order,
      reviewedBy: item.reviewedBy ?? "", reviewNotes: item.reviewNotes ?? "", status,
    });
  }
  if (missing.length) {
    throw new Error("IDs/slugs missing from Atlas exports:\n" + missing.join("\n"));
  }
  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, JSON.stringify(output, null, 2), "utf8");
  console.log("Prepared hadiths-ready.json successfully.");
  console.log("Source hadiths: " + source.length);
  console.log("New documents: " + output.length);
  console.log("Skipped existing slugs: " + skippedExisting);
  console.log("Entries kept as draft for review/incomplete status: " + forcedDraft);
  console.log("Output: " + outputPath);
}
main().catch((error) => { console.error("Hadith preparation failed:", error); process.exitCode = 1; });
