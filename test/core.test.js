const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ejs = require("ejs");

const { listingSchema, reviewSchema } = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const listingController = require("../controllers/listingController.js");

test("listing validation accepts form fields and excludes client image metadata", () => {
  const listing = {
    title: "Lake cabin",
    description: "A quiet cabin by the lake.",
    price: 120,
    location: "Lake Town",
    country: "Canada",
  };

  assert.equal(listingSchema.validate({ listing }).error, undefined);
  assert.equal(listingSchema.validate({ listing }).value.listing.category, "Trending");
  assert.ok(
    listingSchema.validate({ listing: { ...listing, category: "Unknown" } }).error,
  );
  assert.ok(
    listingSchema.validate({ listing: { ...listing, image: { url: "https://example.test" } } }).error,
  );
});

test("listing search and category filters combine as safe database conditions", async () => {
  const originalFind = Listing.find;
  let capturedFilter;
  let renderedView;
  let renderedLocals;

  Listing.find = async (filter) => {
    capturedFilter = filter;
    return [];
  };

  try {
    await listingController.index(
      { query: { search: "Hyderabad.*", category: "Rooms" } },
      {
        render(view, locals) {
          renderedView = view;
          renderedLocals = locals;
        },
      },
    );
  } finally {
    Listing.find = originalFind;
  }

  assert.equal(renderedView, "listings/index.ejs");
  assert.equal(renderedLocals.searchQuery, "Hyderabad.*");
  assert.equal(renderedLocals.selectedCategory, "Rooms");
  assert.equal(capturedFilter.$and[1].category, "Rooms");

  const searchConditions = capturedFilter.$and[0].$or;
  assert.deepEqual(searchConditions.map((condition) => Object.keys(condition)[0]), [
    "title",
    "location",
    "country",
  ]);
  const titlePattern = searchConditions[0].title;
  assert.equal(titlePattern.test("Hyderabad.*"), true);
  assert.equal(titlePattern.test("Hyderabad hotel"), false);
});

test("Trending category also includes existing listings with no category field", async () => {
  const originalFind = Listing.find;
  let capturedFilter;

  Listing.find = async (filter) => {
    capturedFilter = filter;
    return [];
  };

  try {
    await listingController.index(
      { query: { category: "Trending" } },
      { render() {} },
    );
  } finally {
    Listing.find = originalFind;
  }

  assert.deepEqual(capturedFilter.$or, [
    { category: "Trending" },
    { category: { $exists: false } },
    { category: null },
  ]);
});

test("review validation keeps ratings in the one to five range", () => {
  const review = { comment: "Nice stay", rating: 5 };

  assert.equal(reviewSchema.validate({ review }).error, undefined);
  assert.ok(reviewSchema.validate({ review: { ...review, rating: 6 } }).error);
  assert.ok(reviewSchema.validate({ review: { ...review, rating: 0 } }).error);
});

test("all EJS templates compile", () => {
  const templateFiles = [];
  const viewsDirectory = path.join(__dirname, "..", "views");

  function collectTemplates(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filePath = path.join(directory, entry.name);
      if (entry.isDirectory()) collectTemplates(filePath);
      else if (filePath.endsWith(".ejs")) templateFiles.push(filePath);
    }
  }

  collectTemplates(viewsDirectory);

  for (const filePath of templateFiles) {
    assert.doesNotThrow(() => ejs.compile(fs.readFileSync(filePath, "utf8"), { filename: filePath }));
  }
});

test("wrapAsync forwards rejected handlers to next", async () => {
  const expectedError = new Error("expected failure");
  let forwardedError;
  const handler = wrapAsync(async () => {
    throw expectedError;
  });

  handler({}, {}, (error) => {
    forwardedError = error;
  });

  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(forwardedError, expectedError);
});
