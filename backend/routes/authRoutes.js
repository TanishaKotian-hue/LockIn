'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');

const { protect } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');
const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
} = require('../controllers/authController');

const router = express.Router();

// ─── Rate limiter: 15 requests per 15 minutes ─────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});

// Apply rate limiter to ALL auth routes
router.use(authLimiter);

// ─── Validation rule sets ─────────────────────────────────────────────────────
const registerValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('college').notEmpty().withMessage('College is required').trim(),
  body('course').notEmpty().withMessage('Course is required').trim(),
  body('yearOfStudy')
    .isInt({ min: 1, max: 10 })
    .withMessage('Year of study must be an integer between 1 and 10'),
];

const loginValidation = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
// POST /api/auth/register
router.post('/register', registerValidation, runValidation, register);

// POST /api/auth/login
router.post('/login', loginValidation, runValidation, login);

// POST /api/auth/logout
router.post('/logout', logout);

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword);

// PUT /api/auth/reset-password/:token
router.put('/reset-password/:token', resetPassword);

// GET /api/auth/me  (protected)
router.get('/me', protect, getMe);

module.exports = router;
