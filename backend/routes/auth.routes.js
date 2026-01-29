// routes/auth.routes.js
const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authController = require('../controllers/auth.controller');

const router = express.Router();

/**
 * @route   POST /api/auth/admin/login
 * @desc    Admin login
 * @access  Public
 */
router.post(
  '/admin/login',
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  authController.adminLogin
);

/**
 * @route   POST /api/auth/center/login
 * @desc    Tuition center login
 * @access  Public
 */
router.post(
  '/center/login',
  [
    body('user_id').notEmpty().withMessage('User ID is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  authController.centerLogin
);

/**
 * @route   POST /api/auth/center/register
 * @desc    Tuition center self-registration
 * @access  Public
 */
router.post(
  '/center/register',
  [
    body('center_name').notEmpty().withMessage('Center name is required')
      .isLength({ min: 3 }).withMessage('Center name must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').notEmpty().withMessage('Phone number is required')
      .matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('address').notEmpty().withMessage('Address is required')
  ],
  validate,
  authController.centerRegister
);

module.exports = router;
