const multer = require("multer");
const path = require("path");
const { storage, getMissingCloudinaryEnvVars } = require("../config/cloudConfig.js");
const ExpressError = require("../utils/ExpressError.js");

const allowedTypes = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
]);

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.get(extension) !== String(file.mimetype || "").toLowerCase()) {
      return callback(new ExpressError(400, "Only PNG and JPG image files are allowed."));
    }

    callback(null, true);
  },
});

const uploadListingImage = (req, res, next) => {
  const missingEnvVars = getMissingCloudinaryEnvVars();

  if (missingEnvVars.length > 0) {
    console.error(
      `[listing-image-upload] Cloudinary configuration is missing: ${missingEnvVars.join(", ")}`,
    );

    return next(
      new ExpressError(
        503,
        "Image uploads are not configured on the server. Please contact the administrator.",
      ),
    );
  }

  upload.single("listing[image]")(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(new ExpressError(413, "The listing image must be 5 MB or smaller."));
      }

      return next(new ExpressError(400, "The listing image upload could not be processed."));
    }

    if (error instanceof ExpressError) return next(error);

    // Log useful provider diagnostics locally while keeping credentials out of logs and responses.
    const safeMessage = redactSensitiveValues(error.message || "Unknown upload error");
    console.error("[listing-image-upload] Storage provider error", {
      name: error.name || "Error",
      message: safeMessage,
      code: error.code ? redactSensitiveValues(error.code) : undefined,
      http_code: error.http_code || error.statusCode,
    });

    return next(new ExpressError(502, "Image upload failed. Please try again."));
  });
};

function redactSensitiveValues(message) {
  let safeMessage = String(message);

  for (const name of ["CLOUD_NAME", "CLOUD_API_KEY", "CLOUD_API_SECRET"]) {
    const value = process.env[name];
    if (value) safeMessage = safeMessage.split(value).join("[redacted]");
  }

  return safeMessage.replace(
    /(api[_\s-]?secret|api[_\s-]?key|authorization|cloudinary:\/\/)[^\s,;]*/gi,
    "$1[redacted]",
  );
}

module.exports = { uploadListingImage };
