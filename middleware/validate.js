const { listingSchema, reviewSchema } = require("../schema.js");
const { ExpressError } = require("../utils/ExpressError.js");

function createValidator(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const message = error.details.map((detail) => detail.message).join(", ");
      return next(new ExpressError(400, message));
    }

    req.body = value;
    next();
  };
}

const validateListing = createValidator(listingSchema);
const validateReview = createValidator(reviewSchema);

module.exports = { validateListing, validateReview };
