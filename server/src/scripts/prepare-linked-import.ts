import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dataDir = path.join(root, "src", "data");
const refsDir = path.join(root, "import-reference");

async function json(file: string, fallback?: unknown): Promise<any> {
  try { return JSON.parse(await readFile(file, "utf8")); }
  catch (error) { if (fallback !== undefined) return fallback; throw error; }
}
function rows(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.documents)) return value.documents;
  throw new Error("Expected a JSON array or an Atlas export with a documents array.");
}
function oid(value: any): string {
  if (typeof value === "string") return value;
  if (typeof value?.$oid === "string") return value.$oid;
  return value?._id ? oid(value._id) : "";
}
function validStatus(value: unknown): string {
  return ["draft", "under_review", "approved", "published", "archived"].includes(String(value))
    ? String(value) : "draft";
}
async function main() {
  const duaData = await json(path.join(dataDir, "duas.json"));
  const duaCategories = rows(await json(path.join(refsDir, "duacategories.json")));
  const existingDuas = rows(await json(path.join(refsDir, "existing-duas.json"), []));
  const categoryMap = new Map(duaCategories.map((x) => [String(x.slug), oid(x._id)]));
  const existingDuaKeys = new Set(existingDuas.map((x) => `${oid(x.category)}:${x.order}`));
  const missing: string[] = [];
  const duas: any[] = [];
  let skippedDuas = 0;
  for (const item of rows(duaData.duas)) {
    const categoryId = categoryMap.get(String(item.categorySlug));
    if (!categoryId) { missing.push("Dua category: " + item.categorySlug); continue; }
    const key = `${categoryId}:${item.order}`;
    if (existingDuaKeys.has(key)) { skippedDuas++; continue; }
    const { categorySlug, ...rest } = item;
    duas.push({ ...rest, category: { $oid: categoryId }, status: validStatus(item.status) });
  }

  const periodRows = rows(await json(path.join(refsDir, "seerahperiods.json")));
  const existingEvents = rows(await json(path.join(refsDir, "existing-seerah-events.json"), []));
  const periodMap = new Map(periodRows.map((x) => [String(x.slug), oid(x._id)]));
  const existingEventSlugs = new Set(existingEvents.map((x) => String(x.slug)));
  const eventsSource = rows(await json(path.join(dataDir, "seerah-events.json")));
  const events: any[] = [];
  let skippedEvents = 0;
  for (const item of eventsSource) {
    if (existingEventSlugs.has(String(item.slug))) { skippedEvents++; continue; }
    const periodId = periodMap.get(String(item.periodSlug));
    if (!periodId) { missing.push("Seerah period: " + item.periodSlug + " for " + item.slug); continue; }
    const { periodSlug, ...rest } = item;
    events.push({ ...rest, period: { $oid: periodId }, status: validStatus(item.status) });
  }

  if (missing.length) throw new Error("Missing references in Atlas exports:\n" + [...new Set(missing)].join("\n"));
  await writeFile(path.join(root, "duas-ready.json"), JSON.stringify(duas, null, 2), "utf8");
  await writeFile(path.join(root, "seerah-events-ready.json"), JSON.stringify(events, null, 2), "utf8");
  console.log("Offline linked-content files prepared.");
  console.log(`Duas: ${duas.length} new, ${skippedDuas} already present.`);
  console.log(`Seerah events: ${events.length} new, ${skippedEvents} already present.`);
  console.log("Outputs: server/duas-ready.json and server/seerah-events-ready.json");
}
main().catch((error) => { console.error("Linked import preparation failed:", error); process.exitCode = 1; });
