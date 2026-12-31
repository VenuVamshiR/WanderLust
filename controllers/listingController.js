const Listing = require("../models/listing.js");
const {
  DEFAULT_LISTING_CATEGORY,
  ESTIMATED_TAX_RATE,
  LISTING_CATEGORIES,
} = require("../utils/constants.js");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function index(req, res) {
  const searchQuery =
    typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  const requestedCategory =
    typeof req.query.category === "string" ? req.query.category.trim() : "";
  const selectedCategory = LISTING_CATEGORIES.includes(requestedCategory)
    ? requestedCategory
    : "";
  const conditions = [];

  if (searchQuery) {
    const searchPattern = new RegExp(escapeRegex(searchQuery), "i");
    conditions.push({
      $or: [
        { title: searchPattern },
        { location: searchPattern },
        { country: searchPattern },
      ],
    });
  }

  if (selectedCategory === DEFAULT_LISTING_CATEGORY) {
    conditions.push({
      $or: [
        { category: DEFAULT_LISTING_CATEGORY },
        { category: { $exists: false } },
        { category: null },
      ],
    });
  } else if (selectedCategory) {
    conditions.push({ category: selectedCategory });
  }

  const filter = conditions.length > 1
    ? { $and: conditions }
    : conditions[0] || {};
  const allListings = await Listing.find(filter);

  res.render("listings/index.ejs", {
    allListings,
    searchQuery,
    selectedCategory,
    listingCategories: LISTING_CATEGORIES,
    estimatedTaxRate: ESTIMATED_TAX_RATE,
  });
}

function renderNewForm(req, res) {
  res.render("listings/new.ejs", {
    listingCategories: LISTING_CATEGORIES,
    defaultCategory: DEFAULT_LISTING_CATEGORY,
  });
}

async function createListing(req, res) {
  const newListing = new Listing(req.body.listing);
  newListing.image = {
    url: req.file.path,
    filename: req.file.filename,
  };
  newListing.owner = req.user._id;

  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
}

async function showListing(req, res) {
  const listing = await Listing.findById(req.params.id)
    .populate("owner")
    .populate({ path: "reviews", populate: { path: "author" } });

  if (!listing) {
    req.flash("error", "Listing not found or may have been deleted!");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing });
}

async function renderEditForm(req, res) {
  const listing = await Listing.findById(req.params.id);

  if (!listing) {
    req.flash("error", "Cannot edit: Listing not found!");
    return res.redirect("/listings");
  }

  res.render("listings/edit.ejs", {
    listing,
    listingCategories: LISTING_CATEGORIES,
    defaultCategory: DEFAULT_LISTING_CATEGORY,
  });
}

async function updateListing(req, res) {
  const listingData = { ...req.body.listing };

  if (req.file) {
    listingData.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  const updatedListing = await Listing.findByIdAndUpdate(
    req.params.id,
    listingData,
    { runValidators: true, new: true },
  );

  if (!updatedListing) {
    req.flash("error", "Cannot update: Listing not found!");
    return res.redirect("/listings");
  }

  req.flash("success", "Listing Updated Successfully!");
  res.redirect(`/listings/${req.params.id}`);
}

async function destroyListing(req, res) {
  const deletedListing = await Listing.findByIdAndDelete(req.params.id);

  if (!deletedListing) {
    req.flash("error", "Listing not found or already deleted!");
    return res.redirect("/listings");
  }

  req.flash("success", "Listing Deleted Successfully!");
  res.redirect("/listings");
}

module.exports = {
  index,
  renderNewForm,
  createListing,
  showListing,
  renderEditForm,
  updateListing,
  destroyListing,
};

