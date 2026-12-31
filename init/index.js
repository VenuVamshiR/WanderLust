const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
});

const mongoose = require("mongoose");

// Import models and initial listing data
const User = require("../models/user.js");
const Listing = require("../models/listing.js");
const initData = require("./data.js");

// Import database connection function
const connectDB = require("../config/db.js");

// Demo owner credentials
const DEMO_USER = {
  username: "Wanderlust",
  email: "wanderlust@gmail.com",
  password: "wanderlust",
};

// Initialize the database
async function initDB() {
  try {
    // 1. Connect to MongoDB Atlas
    await connectDB();

    // 2. Find the existing demo user or create a new one
    let demoUser = await User.findOne({
      username: DEMO_USER.username,
    });

    if (!demoUser) {
      demoUser = await User.register(
        new User({
          username: DEMO_USER.username,
          email: DEMO_USER.email,
        }),
        DEMO_USER.password,
      );

      console.log("Demo user created successfully.");
    } else {
      console.log("Demo user already exists.");
    }

    // 3. Prepare listing operations with the demo user as owner
    const operations = initData.data.map((listing) => ({
      updateOne: {
        filter: {
          title: listing.title,
          location: listing.location,
          country: listing.country,
        },
        update: {
          $set: {
            owner: demoUser._id,
          },
          $setOnInsert: {
            ...listing,
          },
        },
        upsert: true,
      },
    }));

    // 4. Insert missing listings and assign ownership
    const result = await Listing.bulkWrite(operations);

    // 5. Display initialization summary
    console.log("\n========== DATABASE INITIALIZATION ==========");
    console.log("Demo Owner:", demoUser.username);
    console.log("Email:", demoUser.email);
    console.log("Total Listings Processed:", operations.length);
    console.log("New Listings Inserted:", result.upsertedCount);
    console.log("Existing Listings Matched:", result.matchedCount);
    console.log("=============================================");
    console.log("Database initialized successfully!");
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exitCode = 1;
  } finally {
    // 6. Close the MongoDB connection
    await mongoose.connection.close();
  }
}

// Execute database initialization
initDB();
