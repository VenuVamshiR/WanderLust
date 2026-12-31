const mongoose = require("mongoose");


const dbUrl = process.env.MONGODB_URI;

async function connectDB() {
  try {
    await mongoose.connect(dbUrl);
    console.log("MongoDB connected!");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
