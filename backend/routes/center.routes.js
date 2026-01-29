// routes/center.routes.js
const express = require('express');
const { body, query, param } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticateToken, authorizeCenter } = require('../middleware/auth');
const centerController = require('../controllers/center.controller');

const router = express.Router();

// Apply authentication and center authorization to all routes
router.use(authenticateToken, authorizeCenter);

/**
 * @route   GET /api/center/dashboard
 * @desc    Get center dashboard data
 * @access  Center only
 */
router.get('/dashboard', centerController.getDashboard);

/**
 * @route   GET /api/center/profile
 * @desc    Get center profile
 * @access  Center only
 */
router.get('/profile', centerController.getProfile);

/**
 * @route   PUT /api/center/profile
 * @desc    Update center profile
 * @access  Center only
 */
router.put(
  '/profile',
  [
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits')
  ],
  validate,
  centerController.updateProfile
);

/**
 * @route   POST /api/center/change-password
 * @desc    Change center password
 * @access  Center only
 */
router.post(
  '/change-password',
  [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').notEmpty().withMessage('New password is required')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  ],
  validate,
  centerController.changePassword
);

/**
 * @route   POST /api/center/students
 * @desc    Add new student
 * @access  Center only
 */
router.post(
  '/students',
  [
    body('student_name').notEmpty().withMessage('Student name is required')
      .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('parent_phone').optional().matches(/^[0-9]{10}$/).withMessage('Parent phone must be 10 digits'),
    body('gender').optional().isIn(['male', 'female', 'other']),
    body('status').optional().isIn(['active', 'inactive', 'graduated', 'dropped'])
  ],
  validate,
  centerController.addStudent
);

/**
 * @route   GET /api/center/students
 * @desc    Get all students of the center
 * @access  Center only
 */
router.get(
  '/students',
  [
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'dropped']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  centerController.getStudents
);

/**
 * @route   GET /api/center/students/:studentId
 * @desc    Get single student details
 * @access  Center only
 */
router.get(
  '/students/:studentId',
  [
    param('studentId').isInt().withMessage('Invalid student ID')
  ],
  validate,
  centerController.getStudentById
);

/**
 * @route   PUT /api/center/students/:studentId
 * @desc    Update student details
 * @access  Center only
 */
router.put(
  '/students/:studentId',
  [
    param('studentId').isInt().withMessage('Invalid student ID'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('parent_phone').optional().matches(/^[0-9]{10}$/).withMessage('Parent phone must be 10 digits'),
    body('gender').optional().isIn(['male', 'female', 'other']),
    body('status').optional().isIn(['active', 'inactive', 'graduated', 'dropped'])
  ],
  validate,
  centerController.updateStudent
);

/**
 * @route   DELETE /api/center/students/:studentId
 * @desc    Delete student
 * @access  Center only
 */
router.delete(
  '/students/:studentId',
  [
    param('studentId').isInt().withMessage('Invalid student ID')
  ],
  validate,
  centerController.deleteStudent
);

module.exports = router;
