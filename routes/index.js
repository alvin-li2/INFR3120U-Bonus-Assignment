let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');
const passport = require('passport');
let DB = require('../config/db');
let userModel = require('../models/user');
let User = userModel.User;

/* Login user */
router.get('/login', async (req, res, next) => {
  if (!req.user) {
    res.render('Auth/login', {
      title: 'Login',
      displayName: req.user ? req.user.displayName : '',
      message: req.flash('loginMessage')
    })
  }
  else {
    return res.redirect('/');
  }
})
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      req.flash('loginMessage', 'AuthenticationError');
      return res.redirect('/login')
    }
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }
      return res.redirect('/workout')
    });
  })(req, res, next)
})
/* register */
router.get('/register', async (req, res, next) => {
  if (!req.user) {
    res.render('Auth/register', {
      title: 'Register',
      displayName: req.user ? req.user.displayName:'',
      message: req.flash('registerMessage'),
      displayName: req.user ? req.user.displayName : ''
    })
  }
  else {
    return res.redirect('/');
  }
})
/* register post */
router.post('/register', async (req, res, next) => {
  try {
    let newUser = new User({
      username: req.body.username,
      //password: req.body.password,
      email: req.body.email,
      displayName: req.body.displayName
    });
    let registeredUser = await User.register(newUser, req.body.password);
    req.login(registeredUser, (loginErr) => {
      if (loginErr) return next(loginErr);
      req.flash('registerMessage', 'Registration successful');
      return res.redirect('/workout');
    });
  }
  catch (err) {
    console.log('Error inserting the new user:', err);
    if (err.name == 'UserExistsError') {
      req.flash('registerMessage', 'User already exists');
    }
    else {
      req.flash('registerMessage', 'Registration error');
    }
    return res.redirect('/register');
  }
})

/* Google OAuth */
router.get('/auth/google', (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    req.flash('loginMessage', 'Google login is not configured yet.');
    return res.redirect('/login');
  }
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/auth/google/callback', (req, res, next) => {
  passport.authenticate('google', { failureRedirect: '/login' }, (err, user) => {
    if (err) return next(err);
    if (!user) {
      req.flash('loginMessage', 'Google authentication failed.');
      return res.redirect('/login');
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return res.redirect('/workout');
    });
  })(req, res, next);
});

/* GitHub OAuth */
router.get('/auth/github', (req, res, next) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
    req.flash('loginMessage', 'GitHub login is not configured yet.');
    return res.redirect('/login');
  }
  passport.authenticate('github', { scope: ['user:email'] })(req, res, next);
});

router.get('/auth/github/callback', (req, res, next) => {
  passport.authenticate('github', { failureRedirect: '/login' }, (err, user) => {
    if (err) return next(err);
    if (!user) {
      req.flash('loginMessage', 'GitHub authentication failed.');
      return res.redirect('/login');
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return res.redirect('/workout');
    });
  })(req, res, next);
});

/* logout */
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    return res.redirect('/');
  });
});
  /* GET home page. */
  router.get('/', function (req, res, next) {
    res.render('index', { title: 'Home', displayName: req.user ? req.user.displayName:'' });
  });
  /* GET home page. */
  router.get('/home', function (req, res, next) {
    res.render('index', { title: 'Home', displayName: req.user ? req.user.displayName:'' });
  });

  module.exports = router;
