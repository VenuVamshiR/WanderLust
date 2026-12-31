const { ExpressError } = require("../utils/ExpressError.js");

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) return next();

  req.session.redirectUrl = req.originalUrl;
  req.flash("error", "You must be logged in to access this page!");
  return res.redirect("/login");
}

function saveRedirectUrl(req, res, next) {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }

  next();
}

module.exports = { isLoggedIn, saveRedirectUrl };
