const { ExpressError } = require("../utils/ExpressError.js");

function notFound(req, res, next) {
  next(new ExpressError(404, "Page Not Found!"));
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Something Went Wrong!";

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format!";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = err.message;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists!";
  } else if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = err.code === "LIMIT_FILE_SIZE"
      ? "The listing image must be 5 MB or smaller."
      : "The listing image upload could not be processed.";
  }

  if (statusCode >= 500) {
    console.error("[request-error]", {
      name: err.name || "Error",
      message: redactSecrets(err.message || "Unknown server error"),
      method: req.method,
      path: req.path,
    });
  }

  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong. Please try again later.";
  }

  res.status(statusCode).render("error.ejs", { message });
}

function redactSecrets(message) {
  let safeMessage = String(message);

  for (const name of [
    "CLOUD_NAME",
    "CLOUD_API_KEY",
    "CLOUD_API_SECRET",
    "SESSION_SECRET",
    "MONGODB_URI",
    "MONGO_URL",
  ]) {
    const value = process.env[name];
    if (value) safeMessage = safeMessage.split(value).join("[redacted]");
  }

  return safeMessage.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, "[redacted MongoDB URI]");
}

module.exports = { notFound, errorHandler };
