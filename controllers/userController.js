const User = require("../models/user.js");

function renderSignupForm(req, res) {
  res.render("users/signup.ejs");
}

async function createDemoUser(req, res) {
  const demoUser = new User({
    email: "student@gmail.com",
    username: "delta-student",
  });
  const registeredUser = await User.register(demoUser, "helloworld");
  res.send(registeredUser);
}

async function signup(req, res, next) {
  try {
    const { username, email, password } = req.body;
    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password);

    req.login(registeredUser, (error) => {
      if (error) return next(error);

      req.flash("success", "Welcome to WanderLust!");
      res.redirect("/listings");
    });
  } catch (error) {
    req.flash("error", error.message);
    res.redirect("/signup");
  }
}

function renderLoginForm(req, res) {
  res.render("users/login.ejs");
}

function login(req, res) {
  const redirectUrl = res.locals.redirectUrl || "/listings";
  delete req.session.redirectUrl;

  req.flash("success", "Welcome back to WanderLust!");
  res.redirect(redirectUrl);
}

function logout(req, res, next) {
  req.logout((error) => {
    if (error) return next(error);

    req.flash("success", "You have been logged out successfully!");
    res.redirect("/listings");
  });
}

module.exports = {
  renderSignupForm,
  createDemoUser,
  signup,
  renderLoginForm,
  login,
  logout,
};

