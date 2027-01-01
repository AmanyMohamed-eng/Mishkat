import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { escapeRegex, normalizeArabic } from "../../utils/arabic.js";

// model name -> searchable fields. Arabic text with harakat is matched by a harakat-tolerant pattern.
const targets: Record<string, string[]> = {
  Ayah: ["textSimple"], Tafsir: ["text"], Hadith: ["textArabic", "title"], Azkar: ["text", "title"],
  Dua: ["textArabic", "title"], SeerahEvent: ["titleArabic", "contentArabic"],
  Companion: ["nameArabic", "biography"], Library: ["nameArabic", "summary"], AsmaName: ["nameArabic", "meaning"],
};
const tolerant = (q: string) => [...normalizeArabic(q)].map((c) => {
  const base = c === "ا" ? "[اأإآٱ]" : c === "ي" ? "[يى]" : escapeRegex(c);
  return `${base}[\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]*`;
}).join("");

const router = Router();
router.get("/", async (req, res) => {
  const q = z.string().trim().min(2).max(60).parse(req.query.q);
  const pattern = new RegExp(tolerant(q));
  const entries = await Promise.all(Object.entries(targets).map(async ([name, fields]) => {
    const filter: Record<string, unknown> = { $or: fields.map((f) => ({ [f]: pattern })) };
    if (name !== "Ayah") filter.status = "published";
    return [name, await mongoose.model(name).find(filter).limit(10).lean()] as const;
  }));
  res.json({ success: true, data: Object.fromEntries(entries) });
});
export default router;
