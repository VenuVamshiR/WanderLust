const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

async function createReview(req, res) {
  const listing = await Listing.findById(req.params.id);

  if (!listing) {
    req.flash("error", "Cannot add review: Listing not found!");
    return res.redirect("/listings");
  }

  const newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  listing.reviews.push(newReview);

  await newReview.save();
  await listing.save();

  req.flash("success", "Review Added Successfully!");
  res.redirect(`/listings/${listing._id}`);
}

async function destroyReview(req, res) {
  const { id, reviewId } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Cannot delete review: Listing not found!");
    return res.redirect("/listings");
  }

  const reviewExists = listing.reviews.some((review) => review.toString() === reviewId);
  if (!reviewExists) {
    req.flash("error", "Review not found or already deleted!");
    return res.redirect(`/listings/${id}`);
  }

  listing.reviews.pull(reviewId);
  await listing.save();
  await Review.findByIdAndDelete(reviewId);

  req.flash("success", "Review Deleted Successfully!");
  res.redirect(`/listings/${id}`);
}

module.exports = { createReview, destroyReview };

