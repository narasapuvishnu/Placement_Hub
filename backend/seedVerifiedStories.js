require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Experience = require("./models/Experience");
const verifiedExperienceReports = require("./verifiedExperienceReports");

const seedVerifiedStories = async () => {
  await connectDB();
  let inserted = 0;

  for (const story of verifiedExperienceReports) {
    const result = await Experience.updateOne(
      { sourceUrl: story.sourceUrl },
      { $setOnInsert: story },
      { upsert: true, runValidators: true }
    );
    if (result.upsertedCount) inserted += 1;
  }

  console.log(`Added ${inserted} new source-attributed interview stories.`);
  await mongoose.disconnect();
};

seedVerifiedStories().catch(async (error) => {
  console.error("Story seed failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});