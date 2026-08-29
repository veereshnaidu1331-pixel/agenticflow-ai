const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/errorMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Full name is required.').isLength({ min: 2 }).withMessage('Name must be at least 2 characters.'),
    body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
    body('role').optional().isIn(['admin', 'operator']).withMessage('Role must be either admin or operator.'),
    handleValidationErrors,
  ],
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
    handleValidationErrors,
  ],
  authController.login
);

// GET /api/auth/me
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
