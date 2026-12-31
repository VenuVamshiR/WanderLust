const mongoose = require("mongoose");
const Review = require("./review.js");
const {
  LISTING_CATEGORIES,
  DEFAULT_LISTING_CATEGORY,
} = require("../utils/constants.js");

const DEFAULT_LISTING_IMAGE =
  "https://images.unsplash.com/photo-1625505826533-5c80aca7d157";

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  category: {
    type: String,
    enum: LISTING_CATEGORIES,
    default: DEFAULT_LISTING_CATEGORY,
  },
  image: {
    filename: {
      type: String,
      default: "listingimage",
    },
    url: {
      type: String,
      default: DEFAULT_LISTING_IMAGE,
      set: (value) => (value === "" ? DEFAULT_LISTING_IMAGE : value),
    },
  },
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});

listingSchema.post("findOneAndDelete", async function (listing) {
  if (!listing) return;

  await Review.deleteMany({
    _id: { $in: listing.reviews },
  });
});

module.exports = mongoose.model("Listing", listingSchema);

