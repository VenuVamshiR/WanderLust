const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

// ==========================================
// 1. IMPORT DEPENDENCIES
// ==========================================

const express = require("express");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

// ==========================================
// 2. IMPORT MODELS & CONFIGURATION
// ==========================================

const User = require("./models/user.js");
const connectDB = require("./config/db.js");

// ==========================================
// 3. IMPORT MIDDLEWARE
// ==========================================

const { saveRedirectUrl } = require("./middleware/auth.js");
const { notFound, errorHandler } = require("./middleware/errorHandler.js");

const { LISTING_CATEGORIES } = require("./utils/constants.js");

// ==========================================
// 4. IMPORT ROUTES
// ==========================================

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// ==========================================
// 5. INITIALIZE EXPRESS APPLICATION
// ==========================================

const app = express();

// ==========================================
// 6. VIEW ENGINE CONFIGURATION
// ==========================================

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ==========================================
// 7. GLOBAL MIDDLEWARE
// ==========================================

// Parse incoming form data and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Support PUT and DELETE requests through HTML forms
app.use(methodOverride("_method"));

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, "public")));

// ==========================================
// 8. MONGODB SESSION STORE
// ==========================================

// Store Express sessions in MongoDB Atlas
const store = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,

  crypto: {
    secret: process.env.SESSION_SECRET,
  },

  // Update session only when necessary (24 hours)
  touchAfter: 24 * 3600,
});

// Handle session store errors
store.on("error", (err) => {
  console.log("ERROR IN MONGO SESSION STORE:", err);
});

// ==========================================
// 9. EXPRESS SESSION CONFIGURATION
// ==========================================

const sessionOptions = {
  store,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,

  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
};

// Initialize session middleware
app.use(session(sessionOptions));

// ==========================================
// 10. FLASH MESSAGES
// ==========================================

app.use(flash());

// ==========================================
// 11. PASSPORT AUTHENTICATION
// ==========================================

app.use(passport.initialize());
app.use(passport.session());

// Configure local username/password authentication
passport.use(new LocalStrategy(User.authenticate()));

// Serialize and deserialize users
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ==========================================
// 12. SHARED EJS VARIABLES
// ==========================================

app.use((req, res, next) => {
  // Flash messages
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");

  // Currently authenticated user
  res.locals.currUser = req.user;

  // Search query
  res.locals.searchQuery =
    typeof req.query.search === "string" ? req.query.search.trim() : "";

  // Validate selected listing category
  const category =
    typeof req.query.category === "string" ? req.query.category.trim() : "";

  res.locals.selectedCategory = LISTING_CATEGORIES.includes(category)
    ? category
    : "";

  next();
});

// ==========================================
// 13. AUTHENTICATION REDIRECT MIDDLEWARE
// ==========================================

app.use(saveRedirectUrl);

// ==========================================
// 14. APPLICATION ROUTES
// ==========================================

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use("/", userRouter);
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);

// ==========================================
// 15. ERROR HANDLING
// ==========================================

app.use(notFound);
app.use(errorHandler);

// ==========================================
// 16. DATABASE CONNECTION & SERVER START
// ==========================================

connectDB()
  .then(() => {
    app.listen(8080, () => {
      console.log("WanderLust running on port 8080");
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });

// ==========================================
// 17. EXPORT APPLICATION
// ==========================================

module.exports = app;
