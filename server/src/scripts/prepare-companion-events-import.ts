import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDir = path.resolve(process.cwd(), "src/data");
const outputDir = path.resolve(process.cwd(), "imports");
const objectId = (key: string) => createHash("sha256").update("mishkat:" + key).digest("hex").slice(0, 24);
const read = async (file: string) => JSON.parse(await readFile(path.join(dataDir, file), "utf8"));

async function main() {
  await mkdir(outputDir, { recursive: true });
  const parts = await Promise.all([1,2,3,4].map((n) => read(`companions/companions-part-0${n}.json`)));
  const companions = parts.flat();
  const companionIds = new Map(companions.map((x: any) => [x.slug, objectId("companion:" + x.slug)]));
  const source = await read("companions-events-source.json");
  const missing = new Set<string>();
  const events = source.map((event: any) => {
    const ids = event.companions.map((slug: string) => {
      const id = companionIds.get(slug);
      if (!id) missing.add(slug);
      return id;
    }).filter(Boolean);
    if (ids.length !== event.companions.length) throw new Error("Unknown companion slugs: " + [...missing].join(", "));
    const { companions: _slugs, ...rest } = event;
    return {
      ...rest,
      companions: ids.map((id: string) => ({ $oid: id })),
      order: Number(event.order),
      status: "under_review",
    };
  });
  await writeFile(path.join(outputDir, "companion-events.json"), JSON.stringify(events, null, 2), "utf8");
  console.log("Companion events prepared: " + events.length);
  console.log("Output: server/imports/companion-events.json");
  console.log("All records remain under_review pending source and wording review.");
}
main().catch((error) => { console.error("Companion event import preparation failed:", error); process.exitCode = 1; });
