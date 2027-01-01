import "dotenv/config";
import mongoose from "mongoose";
import Azkar from "../modules/azkar/models/azkar.model.js";
import azkarData from "../data/azkar-source.json" with { type: "json" };
import type { ContentStatus } from "../shared/content-status.js";
import {
  seedSourceSchema,
  type AzkarCategory,
} from "../modules/azkar/azkar.validation.js";

const categoryMap: Record<string, AzkarCategory[]> = {
  "أذكار الصباح والمساء": ["morning", "evening"],
  "أذكار بعد السلام من الصلاة المفروضة": ["after-prayer"],
  "أذكار النوم": ["sleep"],
  "أذكار الاستيقاظ من النوم": ["waking-up"],
};

const categoryLabels: Record<AzkarCategory, string> = {
  morning: "الصباح",
  evening: "المساء",
  "after-prayer": "بعد الصلاة",
  sleep: "النوم",
  "waking-up": "الاستيقاظ",
  general: "عامة",
};

let generalOrder = 0;

const buildDocuments = () =>
  seedSourceSchema.parse(azkarData).flatMap((section) => {
    const categories = categoryMap[section.category] ?? (["general"] as AzkarCategory[]);

    return categories.flatMap((category) =>
      section.array.map((zekr) => ({
        order: category === "general" ? ++generalOrder : zekr.id,
        section: section.category,
        category,
        title: category === "general" ? section.category : `ذكر ${categoryLabels[category]} رقم ${zekr.id}`,
        text: zekr.text,
        repeatCount: zekr.count,
        audioUrl: zekr.audio || null,
        reference: { title: "حصن المسلم" },
        status: "draft" as const,
      })),
    );
  });

const seedAzkar = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set");

    // التحقق من البيانات قبل الاتصال بالداتابيز
    const documents = buildDocuments();

    await mongoose.connect(uri, { dbName: "mishkat" });
    console.log("MongoDB connected");

    const result = await Azkar.bulkWrite(
      documents.map((item) => ({
        updateOne: {
          filter: { category: item.category, order: item.order },
          update: { $setOnInsert: item },
          upsert: true,
        },
      })),
      { ordered: false },
    );

    console.log("Azkar seed completed");
    console.log("Total prepared:", documents.length);
    console.log("Inserted:", result.upsertedCount);
    console.log("Already existing:", result.matchedCount);
  } catch (error) {
    console.error("Azkar seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

await seedAzkar();
