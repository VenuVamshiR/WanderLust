const express = require("express");
const reviewController = require("../controllers/reviewController.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware/auth.js");
const { isReviewAuthor } = require("../middleware/ownership.js");
const { validateReview } = require("../middleware/validate.js");

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .post(
    isLoggedIn,
    validateReview,
    wrapAsync(reviewController.createReview),
  );

router
  .route("/:reviewId")
  .delete(
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.destroyReview),
  );

module.exports = router;

