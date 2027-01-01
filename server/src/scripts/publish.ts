import "dotenv/config";
import mongoose from "mongoose";

const allowed = [
  "asmanames",
  "azkars",
  "duas",
  "duacategories",
  "hadiths",
  "hadithcategories",
  "hadithbooks",
  "seerahperiods",
  "seerahevents",
  "companions",
  "companioncategories",
  "tafsirs",
  "libraries",
];

const name = process.argv[2] ?? "";

if (!allowed.includes(name)) {
  throw new Error(`Use one of: ${allowed.join(", ")}`);
}

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured.");
}

try {
  await mongoose.connect(mongoUri, { dbName: "mishkat" });

  const result = await mongoose.connection
    .collection(name)
    .updateMany({ status: "approved" }, { $set: { status: "published" } });

  console.log("Publishing completed.");
  console.log({
    collection: name,
    published: result.modifiedCount,
  });
} catch (error) {
  console.error("Publishing failed:", error);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
