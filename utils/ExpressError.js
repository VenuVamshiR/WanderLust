/*
    ==========================================================
    ExpressError.js — Custom Error Class
    ==========================================================

    Extends JavaScript's built-in Error class.
    Adds an HTTP status code to every custom error.
*/

class ExpressError extends Error {
  constructor(statusCode, message) {
    // Initialize the parent Error class with the message.
    super(message);

    // Store the HTTP status code.
    this.statusCode = statusCode;

    // Identify the error as a custom Express error.
    this.name = "ExpressError";
  }
}

// Export the class for use throughout the application.
module.exports = ExpressError;
