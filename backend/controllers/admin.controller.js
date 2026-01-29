// controllers/admin.controller.js
const { hashPassword } = require('../utils/password');
const { generateUserId: generateUserIdUtil, generatePassword: generatePasswordUtil } = require('../utils/idGenerator');
const db = require('../config/database');

/**
 * Get all tuition centers with filters and pagination
 */
const getAllCenters = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    let baseWhere = ` WHERE 1=1 `;
    const params = [];

    if (status) {
      baseWhere += ' AND tc.registration_status = ?';
      params.push(status);
    }

    if (search) {
      baseWhere += ' AND (tc.center_name LIKE ? OR tc.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // 🔹 Count query (no subquery here)
    const countQuery = `
      SELECT COUNT(*) as total
      FROM tuition_centers tc
      ${baseWhere}
    `;

    const [countResult] = await db.query(countQuery, params);
    const totalRecords = countResult[0].total;

    // 🔹 Main query
    const dataQuery = `
      SELECT 
        tc.*,
        (SELECT COUNT(*) FROM students WHERE center_id = tc.center_id) as student_count
      FROM tuition_centers tc
      ${baseWhere}
      ORDER BY tc.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const dataParams = [...params, parseInt(limit), offset];
    const [centers] = await db.query(dataQuery, dataParams);

    res.json({
      success: true,
      message: 'Tuition centers retrieved successfully',
      data: {
        centers,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(totalRecords / limit),
          total_records: totalRecords,
          per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get centers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve centers',
      error: error.message
    });
  }
};

/**
 * Get single tuition center by ID
 */
const getCenterById = async (req, res) => {
  try {
    const { centerId } = req.params;

    const [centers] = await db.query(
      `SELECT 
        tc.*,
        (SELECT COUNT(*) FROM students WHERE center_id = tc.center_id) as student_count
       FROM tuition_centers tc
       WHERE tc.center_id = ?`,
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    // Remove password from response
    const center = centers[0];
    delete center.password;


    res.json({
      success: true,
      message: 'Center details retrieved successfully',
      data: center
    });

  } catch (error) {
    console.error('Get center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve center',
      error: error.message
    });
  }
};

/**
 * Create tuition center by admin (automatically approved)
 */
const createCenter = async (req, res) => {
  try {
    const { center_name, email, phone, address, contact_person, description, user_id, password } = req.body;
    const adminId = req.user.userId;

    // Check if email or user_id already exists
    const [existing] = await db.query(
      'SELECT center_id FROM tuition_centers WHERE email = ? OR user_id = ?',
      [email, user_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email or User ID already exists'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert center with approved status
    const [result] = await db.query(
      `INSERT INTO tuition_centers 
       (center_name, email, phone, address, contact_person, description, user_id, password, 
        registration_status, created_by, created_by_admin_id, approved_by_admin_id, approved_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved', 'admin', ?, ?, NOW())`,
      [center_name, email, phone, address, contact_person, description, user_id, hashedPassword, adminId, adminId]
    );

    res.status(201).json({
      success: true,
      message: 'Tuition center created and approved successfully',
      data: {
        center_id: result.insertId,
        center_name,
        email,
        user_id,
        password: password, // Return plain password for admin to share
        registration_status: 'approved',
        created_by: 'admin'
      }
    });

  } catch (error) {
    console.error('Create center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create center',
      error: error.message
    });
  }
};

/**
 * Approve tuition center registration
 */
const approveCenter = async (req, res) => {
  try {
    const { centerId } = req.params;
    const { user_id, password } = req.body;
    const adminId = req.user.userId;

    // Check if center exists
    const [centers] = await db.query(
      'SELECT * FROM tuition_centers WHERE center_id = ?',
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    // Check if user_id already exists
    const [existingUserId] = await db.query(
      'SELECT center_id FROM tuition_centers WHERE user_id = ? AND center_id != ?',
      [user_id, centerId]
    );

    if (existingUserId.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User ID already exists. Please choose a different one.'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Update center with credentials and approval
    await db.query(
      `UPDATE tuition_centers 
       SET user_id = ?, password = ?, registration_status = 'approved', 
           approved_by_admin_id = ?, approved_at = NOW()
       WHERE center_id = ?`,
      [user_id, hashedPassword, adminId, centerId]
    );

    res.json({
      success: true,
      message: 'Tuition center approved successfully',
      data: {
        center_id: centerId,
        center_name: centers[0].center_name,
        user_id,
        registration_status: 'approved',
        approved_at: new Date()
      }
    });

  } catch (error) {
    console.error('Approve center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve center',
      error: error.message
    });
  }
};

/**
 * Reject tuition center registration
 */
const rejectCenter = async (req, res) => {
  try {
    const { centerId } = req.params;
    const { rejection_reason } = req.body;

    // Check if center exists
    const [centers] = await db.query(
      'SELECT center_id FROM tuition_centers WHERE center_id = ?',
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    // Update status to rejected
    await db.query(
      `UPDATE tuition_centers 
       SET registration_status = 'rejected', rejection_reason = ?
       WHERE center_id = ?`,
      [rejection_reason, centerId]
    );

    res.json({
      success: true,
      message: 'Tuition center rejected',
      data: {
        center_id: centerId,
        registration_status: 'rejected',
        rejection_reason
      }
    });

  } catch (error) {
    console.error('Reject center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject center',
      error: error.message
    });
  }
};

/**
 * Update tuition center details
 */
const updateCenter = async (req, res) => {
  try {
    const { centerId } = req.params;
    const updates = req.body;

    // Check if center exists
    const [centers] = await db.query(
      'SELECT center_id FROM tuition_centers WHERE center_id = ?',
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    // Build dynamic update query
    const allowedFields = ['center_name', 'email', 'phone', 'address', 'contact_person', 'description'];
    const updateFields = [];
    const params = [];

    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key) && updates[key] !== undefined) {
        updateFields.push(`${key} = ?`);
        params.push(updates[key]);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    params.push(centerId);

    await db.query(
      `UPDATE tuition_centers SET ${updateFields.join(', ')} WHERE center_id = ?`,
      params
    );

    res.json({
      success: true,
      message: 'Tuition center updated successfully',
      data: {
        center_id: centerId
      }
    });

  } catch (error) {
    console.error('Update center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update center',
      error: error.message
    });
  }
};

/**
 * Delete tuition center
 */
const deleteCenter = async (req, res) => {
  try {
    const { centerId } = req.params;

    // Check if center exists
    const [centers] = await db.query(
      'SELECT center_id FROM tuition_centers WHERE center_id = ?',
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    // Delete center (CASCADE will delete students)
    await db.query('DELETE FROM tuition_centers WHERE center_id = ?', [centerId]);

    res.json({
      success: true,
      message: 'Tuition center deleted successfully'
    });

  } catch (error) {
    console.error('Delete center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete center',
      error: error.message
    });
  }
};

/**
 * Get all students across all centers
 */
const getAllStudents = async (req, res) => {
  try {
    const { center_id, status, grade, page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT s.*, tc.center_name
      FROM students s
      JOIN tuition_centers tc ON s.center_id = tc.center_id
      WHERE 1=1
    `;
    const params = [];

    // Apply filters
    if (center_id) {
      query += ' AND s.center_id = ?';
      params.push(center_id);
    }

    if (status) {
      query += ' AND s.status = ?';
      params.push(status);
    }

    if (grade) {
      query += ' AND s.grade = ?';
      params.push(grade);
    }

    if (search) {
      query += ' AND s.student_name LIKE ?';
      params.push(`%${search}%`);
    }

    // Get total count
    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) as total FROM');
    const [countResult] = await db.query(countQuery, params);
    const totalRecords = countResult[0].total;

    // Add pagination
    query += ' ORDER BY s.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [students] = await db.query(query, params);

    res.json({
      success: true,
      message: 'Students retrieved successfully',
      data: {
        students,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(totalRecords / limit),
          total_records: totalRecords,
          per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve students',
      error: error.message
    });
  }
};

/**
 * Get students by center
 */
const getStudentsByCenter = async (req, res) => {
  try {
    const { centerId } = req.params;
    const { status, grade, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    // Check if center exists
    const [centers] = await db.query(
      'SELECT center_id, center_name FROM tuition_centers WHERE center_id = ?',
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    let query = 'SELECT * FROM students WHERE center_id = ?';
    const params = [centerId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (grade) {
      query += ' AND grade = ?';
      params.push(grade);
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countResult] = await db.query(countQuery, params);
    const totalRecords = countResult[0].total;

    // Add pagination
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [students] = await db.query(query, params);

    res.json({
      success: true,
      message: 'Students retrieved successfully',
      data: {
        center: centers[0],
        students,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(totalRecords / limit),
          total_records: totalRecords,
          per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get students by center error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve students',
      error: error.message
    });
  }
};

/**
 * Generate user ID
 */
const generateUserId = async (req, res) => {
  try {
    const { center_name } = req.body;

    let userId = generateUserIdUtil(center_name);
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;

    // Ensure uniqueness
    while (!isUnique && attempts < maxAttempts) {
      const [existing] = await db.query(
        'SELECT center_id FROM tuition_centers WHERE user_id = ?',
        [userId]
      );

      if (existing.length === 0) {
        isUnique = true;
      } else {
        userId = generateUserIdUtil(center_name);
        attempts++;
      }
    }

    if (!isUnique) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique user ID. Please try again.'
      });
    }

    res.json({
      success: true,
      message: 'User ID generated successfully',
      data: {
        user_id: userId
      }
    });

  } catch (error) {
    console.error('Generate user ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate user ID',
      error: error.message
    });
  }
};

/**
 * Generate secure password
 */
const generatePassword = (req, res) => {
  try {
    const password = generatePasswordUtil(10);

    res.json({
      success: true,
      message: 'Password generated successfully',
      data: {
        password
      }
    });

  } catch (error) {
    console.error('Generate password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate password',
      error: error.message
    });
  }
};

module.exports = {
  getAllCenters,
  getCenterById,
  createCenter,
  approveCenter,
  rejectCenter,
  updateCenter,
  deleteCenter,
  getAllStudents,
  getStudentsByCenter,
  generateUserId,
  generatePassword
};
