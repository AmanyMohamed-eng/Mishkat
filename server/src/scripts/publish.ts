import "dotenv/config";
import mongoose from "mongoose";

// Publish ONLY after a human has reviewed the content.
const allowed = ["asmanames", "azkars", "duas", "duacategories", "hadiths", "hadithcategories", "hadithbooks",
  "seerahperiods", "seerahevents", "companions", "companioncategories", "tafsirs", "libraries"];
const name = process.argv[2] ?? "";
if (!allowed.includes(name)) throw new Error(`Use one of: ${allowed.join(", ")}`);
await mongoose.connect(process.env.MONGODB_URI!, { dbName: "mishkat" });
const result = await mongoose.connection.collection(name).updateMany(
  { status: { $in: ["draft", "under_review", "approved"] } }, { $set: { status: "published" } });
console.log(`Published ${result.modifiedCount} in ${name}`);
await mongoose.disconnect();
