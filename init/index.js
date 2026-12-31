const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const initData = require("./data.js");
const Listing = require("../models/listing.js");
const { connectDB } = require("../config/db.js");

async function initDB() {
  try {
    await connectDB();

    const operations = initData.data.map((listing) => ({
      updateOne: {
        filter: {
          title: listing.title,
          location: listing.location,
          country: listing.country,
        },
        update: {
          $setOnInsert: {
            ...listing,
            owner: "6b33a578a31b51df6fcd717c",
          },
        },
        upsert: true,
      },
    }));

    await Listing.bulkWrite(operations);
    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Database initialization failed:", error.name);
    process.exitCode = 1;
  } finally {
    await Listing.db.close();
  }
}

initDB();

