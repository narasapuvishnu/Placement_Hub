const mongoose = require("mongoose");
const resolveMongoUri = require("../utils/mongoUri");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(resolveMongoUri(process.env));
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
