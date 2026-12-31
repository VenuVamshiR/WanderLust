/*
    ==========================================================
    schema.js — Joi Validation Schema
    ==========================================================

    Defines the expected structure of listing and review requests.
*/

const Joi = require("joi");
const {
  LISTING_CATEGORIES,
  DEFAULT_LISTING_CATEGORY,
} = require("./utils/constants.js");

// ==========================================================
// 01. LISTING VALIDATION SCHEMA
// ==========================================================

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),

    description: Joi.string().required(),

    category: Joi.string()
      .valid(...LISTING_CATEGORIES)
      .default(DEFAULT_LISTING_CATEGORY),

    price: Joi.number().required().min(0),

    location: Joi.string().required(),

    country: Joi.string().required(),
  }).required(),
});

// ==========================================================
// 02. REVIEW VALIDATION SCHEMA
// ==========================================================

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),

    comment: Joi.string().required(),
  }).required(),
});
