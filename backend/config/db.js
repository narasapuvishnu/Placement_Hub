const mongoose = require("mongoose");
const resolveMongoUri = require("../utils/mongoUri");

let isConnecting = false;

const connectDB = async (attempt = 1) => {
  if (isConnecting || mongoose.connection.readyState === 1) return true;
  isConnecting = true;

  try {
    console.log(`[DB] Waiting for MongoDB connection (attempt ${attempt})...`);
    const conn = await mongoose.connect(resolveMongoUri(process.env), {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[DB] MongoDB Ready: ${conn.connection.host}`);
    isConnecting = false;
    return true;
  } catch (error) {
    isConnecting = false;
    console.error(`[DB] Connection error (attempt ${attempt}): ${error.message}`);
    if (attempt < 3) {
      const delayMs = attempt * 3000;
      setTimeout(() => connectDB(attempt + 1), delayMs).unref();
    } else {
      console.error("[DB] Max initial connection attempts reached. Server remains up; /api/health will report 503.");
    }
    return false;
  }
};

module.exports = connectDB;
