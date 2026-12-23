require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { ensureCompanyCatalogSeeded } = require("./services/companyCatalog");

const seedCompanyCatalog = async () => {
  await connectDB();
  await ensureCompanyCatalogSeeded();
  console.log("Company catalog verified without deleting or replacing existing records.");
  await mongoose.disconnect();
};

seedCompanyCatalog().catch(async (error) => {
  console.error("Company catalog seed failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});