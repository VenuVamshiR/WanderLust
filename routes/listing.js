const express = require("express");
const listingController = require("../controllers/listingController.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware/auth.js");
const { isOwner } = require("../middleware/ownership.js");
const { validateListing } = require("../middleware/validate.js");
const { uploadListingImage } = require("../middleware/upload.js");

const router = express.Router();

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    uploadListingImage,
    (req, res, next) => {
      if (!req.file) {
        return next(new ExpressError(400, "Please select a listing image."));
      }
      next();
    },
    validateListing,
    wrapAsync(listingController.createListing),
  );

router.get("/new", isLoggedIn, listingController.renderNewForm);

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    uploadListingImage,
    validateListing,
    wrapAsync(listingController.updateListing),
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm),
);

module.exports = router;

