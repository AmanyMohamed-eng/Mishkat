import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDir = path.resolve(process.cwd(), "src/data");
const outputDir = path.resolve(process.cwd(), "imports");
const allowedStatuses = new Set(["draft", "under_review", "approved", "published", "archived"]);
const statusOf = (value: unknown) => allowedStatuses.has(String(value)) ? String(value) : "draft";
const objectId = (key: string) => createHash("sha256").update("mishkat:" + key).digest("hex").slice(0, 24);
const read = async (file: string) => JSON.parse(await readFile(path.join(dataDir, file), "utf8"));
const write = async (file: string, data: unknown[]) => writeFile(path.join(outputDir, file), JSON.stringify(data, null, 2), "utf8");

async function main() {
  await mkdir(outputDir, { recursive: true });
  const azkarSource = await read("azkar-source.json");
  const categoryMap: Record<string, string[]> = {
    "أذكار الصباح والمساء": ["morning", "evening"],
    "أذكار بعد السلام من الصلاة المفروضة": ["after-prayer"],
    "أذكار النوم": ["sleep"],
    "أذكار الاستيقاظ من النوم": ["waking-up"],
  };
  const labels: Record<string, string> = { morning: "الصباح", evening: "المساء", "after-prayer": "بعد الصلاة", sleep: "النوم", "waking-up": "الاستيقاظ", general: "عامة" };
  let generalOrder = 0;
  const azkars = azkarSource.flatMap((section: any) => (categoryMap[section.category] ?? ["general"]).flatMap((category: string) =>
    (section.array ?? []).map((item: any) => ({
      _id: { $oid: objectId("azkar:" + category + ":" + item.id + ":" + section.category) },
      order: category === "general" ? ++generalOrder : Number(item.id),
      section: section.category, category,
      title: category === "general" ? section.category : `ذكر ${labels[category]} رقم ${item.id}`,
      text: item.text, repeatCount: Math.max(1, Number(item.count) || 1),
      ...(item.audio || section.audio ? { audioUrl: item.audio || section.audio } : {}),
      reference: { title: "حصن المسلم" }, status: "draft",
    }))
  ));
  await write("azkars.json", azkars);

  const duaSource = await read("duas.json");
  const duaCategoryIds = new Map(duaSource.categories.map((x: any) => [x.slug, objectId("dua-category:" + x.slug)]));
  const duaCategories = duaSource.categories.map((x: any) => ({ ...x, _id: { $oid: duaCategoryIds.get(x.slug) } }));
  const duas = duaSource.duas.map((x: any) => {
    const { categorySlug, ...rest } = x;
    return { ...rest, _id: { $oid: objectId("dua:" + categorySlug + ":" + x.order) }, category: { $oid: duaCategoryIds.get(categorySlug) }, status: statusOf(x.status) };
  });
  await write("dua-categories.json", duaCategories);
  await write("duas.json", duas);

  const periodsSource = await read("seerah-periods.json");
  const periodIds = new Map(periodsSource.map((x: any) => [x.slug, objectId("seerah-period:" + x.slug)]));
  const periods = periodsSource.map((x: any) => ({ ...x, _id: { $oid: periodIds.get(x.slug) }, status: statusOf(x.status) }));
  const eventsSource = await read("seerah-events.json");
  const events = eventsSource.map((x: any) => {
    const { periodSlug, ...rest } = x;
    const periodId = periodIds.get(periodSlug);
    if (!periodId) throw new Error("Unknown seerah period " + periodSlug + " for " + x.slug);
    return { ...rest, _id: { $oid: objectId("seerah-event:" + x.slug) }, period: { $oid: periodId }, status: statusOf(x.status) };
  });
  await write("seerah-periods.json", periods);
  await write("seerah-events.json", events);

  const companionCategoriesSource = await read("companions/categories.json");
  const companionParts = await Promise.all([1,2,3,4].map((n) => read(`companions/companions-part-0${n}.json`)));
  const companionsSource = companionParts.flat();
  const companionIds = new Map(companionsSource.map((x: any) => [x.slug, objectId("companion:" + x.slug)]));
  const companionCategoryIds = new Map(companionCategoriesSource.map((x: any) => [x.slug, objectId("companion-category:" + x.slug)]));
  const companionCategories = companionCategoriesSource.map((x: any) => ({ ...x, _id: { $oid: companionCategoryIds.get(x.slug) }, status: statusOf(x.status) }));
  let unresolvedRelations = 0;
  const companions = companionsSource.map((x: any) => {
    const { categorySlugs = [], relatedCharacterSlugs = [], ...rest } = x;
    const categories = categorySlugs.map((slug: string) => companionCategoryIds.get(slug)).filter(Boolean);
    if (categories.length !== categorySlugs.length) throw new Error("Unknown category for companion " + x.slug);
    const relatedCharacters = relatedCharacterSlugs.map((slug: string) => companionIds.get(slug)).filter(Boolean);
    unresolvedRelations += relatedCharacterSlugs.length - relatedCharacters.length;
    return {
      ...rest, _id: { $oid: companionIds.get(x.slug) },
      categories: categories.map((id: string) => ({ $oid: id })),
      relatedCharacters: relatedCharacters.map((id: string) => ({ $oid: id })),
      status: statusOf(x.status),
    };
  });
  await write("companion-categories.json", companionCategories);
  await write("companions.json", companions);

  const librarySource = await read("library.json");
  const library = librarySource.map((x: any) => ({ ...x, _id: { $oid: objectId("library:" + x.type + ":" + x.slug) }, status: statusOf(x.status) }));
  await write("library.json", library);

  console.log("Mishkat manual import files generated in server/imports/");
  console.log("azkars: " + azkars.length);
  console.log("dua categories: " + duaCategories.length + " | duas: " + duas.length);
  console.log("seerah periods: " + periods.length + " | events: " + events.length);
  console.log("companion categories: " + companionCategories.length + " | companions: " + companions.length);
  console.log("Islamic library records: " + library.length);
  console.log("Unresolved optional companion cross-links omitted: " + unresolvedRelations);
  console.log("Import collections: azkars, duacategories, duas, seerahperiods, seerahevents, companioncategories, companions, libraries.");
}
main().catch((error) => { console.error("Manual import generation failed:", error); process.exitCode = 1; });
