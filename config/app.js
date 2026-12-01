// Load local environment variables before configuring Passport.
require('dotenv').config();

let createError = require('http-errors');
let express = require('express');
let path = require('path');
let cookieParser = require('cookie-parser');
let logger = require('morgan');
let session = require('express-session');
let passport = require('passport');
let passportLocal = require('passport-local');
let GoogleStrategy = require('passport-google-oauth20').Strategy;
let GitHubStrategy = require('passport-github2').Strategy;
let crypto = require('crypto');
let flash = require('connect-flash');
let indexRouter = require('../routes/index');
let usersRouter = require('../routes/users');
let workoutRouter = require('../routes/workout');

let app = express();

const mongoose = require('mongoose');
let DB = require('./db');
mongoose.connect(process.env.MONGODB_URI || DB.URI);
let mongoDB = mongoose.connection;
mongoDB.on('error', console.error.bind(console, 'Connection Error'));
mongoDB.once('open', () => {
  console.log('Connected to MongoDB');
});

// Session must be initialized before Passport's session middleware.
app.set('trust proxy', 1); // Required when deployed behind Render's proxy.
app.use(session({
  secret: process.env.SESSION_SECRET || 'development-only-change-this-secret',
  saveUninitialized: false,
  resave: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));

let userModel = require('../models/user');
let User = userModel.User;

// Local username/password strategy and session serialization.
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
passport.use(User.createStrategy());

// Find the OAuth account by its provider ID, or create it on first login.
async function findOrCreateOAuthUser(provider, profile) {
  let providerField = provider + 'Id';
  let existingUser = await User.findOne({ [providerField]: String(profile.id) });
  if (existingUser) return existingUser;

  let email = profile.emails && profile.emails.length
    ? profile.emails[0].value
    : `${provider}-${profile.id}@users.invalid`;
  let displayName = profile.displayName || profile.username || `${provider} user`;
  let username = `${provider}-${profile.id}`;

  // A generated password satisfies passport-local-mongoose; OAuth users never need it.
  let newUser = new User({
    username,
    email,
    displayName,
    [providerField]: String(profile.id)
  });
  let generatedPassword = crypto.randomBytes(32).toString('hex');
  return User.register(newUser, generatedPassword);
}

// Only register strategies when credentials are supplied. This lets the app
// start locally before OAuth credentials have been created.
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      return done(null, await findOrCreateOAuthUser('google', profile));
    } catch (err) {
      return done(err);
    }
  }));
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/auth/github/callback',
    scope: ['user:email']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      return done(null, await findOrCreateOAuthUser('github', profile));
    } catch (err) {
      return done(err);
    }
  }));
}

app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

// View engine setup.
app.set('views', path.join(__dirname, '../views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.static(path.join(__dirname, '../node_modules')));

app.use('/workout', workoutRouter);
app.use('/', indexRouter);
app.use('/users', usersRouter);

// Catch 404 and forward to error handler.
app.use(function(req, res, next) {
  next(createError(404));
});

// Error handler.
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error', { title: 'Error' });
});

module.exports = app;
