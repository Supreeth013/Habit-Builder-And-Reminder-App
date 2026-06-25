const express = require('express');
const router = express.Router();
const { signup, login, validateSignup, validateLogin } = require('../controllers/authController');

// POST /api/auth/signup
router.post('/signup', validateSignup, signup);

// POST /api/auth/login
router.post('/login', validateLogin, login);

module.exports = router;
