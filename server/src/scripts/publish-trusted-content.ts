import "dotenv/config";
import mongoose from "mongoose";

// Only publish the content collections involved in the missing public sections.
// Keep unrelated Quran, tafsir, and other collections out of this operation.
const collections = [
  "asmanames",  
   "azkars",
  "duas",
  "duacategories",
  "hadiths",
  "seerahperiods",
  "seerahevents",
  "companions",
  "companioncategories",
  "libraries",
] as const;

const statusesToPublish = ["draft", "under_review", "approved"] as const;
const confirmed = process.argv.includes("--confirm");

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured.");
}

try {
  await mongoose.connect(mongoUri, { dbName: "mishkat" });

  console.log(`Connected to database: ${mongoose.connection.name}`);
  console.log(
    confirmed
      ? "Publishing matching content..."
      : "DRY RUN — no documents will be changed. Re-run with --confirm to publish."
  );

  for (const collectionName of collections) {
    const collection = mongoose.connection.collection(collectionName);
    const filter = { status: { $in: [...statusesToPublish] } };
    const matchingCount = await collection.countDocuments(filter);

    if (!confirmed) {
      console.log({ collection: collectionName, matching: matchingCount, changed: 0 });
      continue;
    }

    const result = await collection.updateMany(filter, {
      $set: { status: "published" },
    });

    console.log({
      collection: collectionName,
      matching: matchingCount,
      changed: result.modifiedCount,
    });
  }

  console.log(confirmed ? "Publishing completed." : "Dry run completed.");
} catch (error) {
  console.error("Content publishing failed:", error);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
