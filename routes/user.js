const express = require("express");
const passport = require("passport");
const userController = require("../controllers/userController.js");
const wrapAsync = require("../utils/wrapAsync.js");

const router = express.Router();

if (process.env.NODE_ENV !== "production") {
  router.get("/demouser", wrapAsync(userController.createDemoUser));
}

router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(wrapAsync(userController.signup));

router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login,
  );

router.get("/logout", userController.logout);

module.exports = router;

