// routes/admin.routes.js
const express = require('express');
const { body, query, param } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

// Apply authentication and admin authorization to all routes
router.use(authenticateToken, authorizeAdmin);

/**
 * @route   GET /api/admin/centers
 * @desc    Get all tuition centers with filters
 * @access  Admin only
 */
router.get(
  '/centers',
  [
    query('status').optional().isIn(['pending', 'approved', 'rejected']),
    query('search').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  adminController.getAllCenters
);

/**
 * @route   GET /api/admin/centers/:centerId
 * @desc    Get single tuition center details
 * @access  Admin only
 */
router.get(
  '/centers/:centerId',
  [
    param('centerId').isInt().withMessage('Invalid center ID')
  ],
  validate,
  adminController.getCenterById
);

/**
 * @route   POST /api/admin/centers/create
 * @desc    Create tuition center by admin
 * @access  Admin only
 */
router.post(
  '/centers/create',
  [
    body('center_name').notEmpty().withMessage('Center name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('address').notEmpty().withMessage('Address is required'),
    body('user_id').notEmpty().withMessage('User ID is required')
      .isLength({ min: 5, max: 50 }).withMessage('User ID must be 5-50 characters'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  adminController.createCenter
);

/**
 * @route   POST /api/admin/centers/:centerId/approve
 * @desc    Approve tuition center registration
 * @access  Admin only
 */
router.post(
  '/centers/:centerId/approve',
  [
    param('centerId').isInt().withMessage('Invalid center ID'),
    body('user_id').notEmpty().withMessage('User ID is required')
      .isLength({ min: 5, max: 50 }).withMessage('User ID must be 5-50 characters'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  adminController.approveCenter
);

/**
 * @route   POST /api/admin/centers/:centerId/reject
 * @desc    Reject tuition center registration
 * @access  Admin only
 */
router.post(
  '/centers/:centerId/reject',
  [
    param('centerId').isInt().withMessage('Invalid center ID'),
    body('rejection_reason').notEmpty().withMessage('Rejection reason is required')
  ],
  validate,
  adminController.rejectCenter
);

/**
 * @route   PATCH /api/admin/centers/:centerId
 * @desc    Update tuition center details
 * @access  Admin only
 */
router.patch(
  '/centers/:centerId',
  [
    param('centerId').isInt().withMessage('Invalid center ID'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits')
  ],
  validate,
  adminController.updateCenter
);

/**
 * @route   DELETE /api/admin/centers/:centerId
 * @desc    Delete tuition center
 * @access  Admin only
 */
router.delete(
  '/centers/:centerId',
  [
    param('centerId').isInt().withMessage('Invalid center ID')
  ],
  validate,
  adminController.deleteCenter
);

/**
 * @route   GET /api/admin/students
 * @desc    Get all students across all centers
 * @access  Admin only
 */
router.get(
  '/students',
  [
    query('center_id').optional().isInt(),
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'dropped']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  adminController.getAllStudents
);

/**
 * @route   GET /api/admin/centers/:centerId/students
 * @desc    Get students by center
 * @access  Admin only
 */
router.get(
  '/centers/:centerId/students',
  [
    param('centerId').isInt().withMessage('Invalid center ID'),
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'dropped']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  adminController.getStudentsByCenter
);

/**
 * @route   POST /api/admin/generate-userid
 * @desc    Generate user ID for tuition center
 * @access  Admin only
 */
router.post(
  '/generate-userid',
  [
    body('center_name').notEmpty().withMessage('Center name is required')
  ],
  validate,
  adminController.generateUserId
);

/**
 * @route   POST /api/admin/generate-password
 * @desc    Generate secure password
 * @access  Admin only
 */
router.post('/generate-password', adminController.generatePassword);

module.exports = router;
