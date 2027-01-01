import "dotenv/config";
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import Library from "../modules/library/library.model.js";

const rows = JSON.parse(readFileSync("src/data/library.json", "utf8"));
for (const row of rows) await new Library(row).validate();
await mongoose.connect(process.env.MONGODB_URI!, { dbName: "mishkat" });
await Library.bulkWrite(rows.map((r: any) => ({ updateOne: { filter: { type: r.type, slug: r.slug }, update: { $setOnInsert: r }, upsert: true } })));
console.log(`Library: ${rows.length}`);
await mongoose.disconnect();
