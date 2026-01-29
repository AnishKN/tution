// controllers/center.controller.js
const { hashPassword, comparePassword, validatePasswordStrength } = require('../utils/password');
const db = require('../config/database');

/**
 * Get dashboard statistics
 */
const getDashboard = async (req, res) => {
  try {
    const centerId = req.user.userId;

    // Get center info
    const [centers] = await db.query(
      `SELECT center_id, center_name, email, phone, address, contact_person 
       FROM tuition_centers WHERE center_id = ?`,
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Center not found'
      });
    }

    // Get statistics
    const [stats] = await db.query(
      `SELECT 
        COUNT(*) as total_students,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_students,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_students,
        SUM(CASE WHEN status = 'graduated' THEN 1 ELSE 0 END) as graduated_students
       FROM students WHERE center_id = ?`,
      [centerId]
    );

    res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: {
        center_info: centers[0],
        statistics: stats[0]
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
      error: error.message
    });
  }
};

/**
 * Get center profile
 */
const getProfile = async (req, res) => {
  try {
    const centerId = req.user.userId;

    const [centers] = await db.query(
      `SELECT center_id, center_name, email, phone, address, contact_person, 
              description, user_id, created_at, updated_at
       FROM tuition_centers WHERE center_id = ?`,
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Center not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: centers[0]
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile',
      error: error.message
    });
  }
};

/**
 * Update center profile
 */
const updateProfile = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const updates = req.body;

    // Build dynamic update query
    const allowedFields = ['center_name', 'phone', 'address', 'contact_person', 'description'];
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
      message: 'Profile updated successfully',
      data: {
        center_id: centerId
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

/**
 * Change password
 */
const changePassword = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const { current_password, new_password } = req.body;

    // Get current password
    const [centers] = await db.query(
      'SELECT password FROM tuition_centers WHERE center_id = ?',
      [centerId]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Center not found'
      });
    }

    // Verify current password
    const isPasswordValid = await comparePassword(current_password, centers[0].password);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Validate new password strength
    const passwordValidation = validatePasswordStrength(new_password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        message: passwordValidation.message
      });
    }

    // Hash and update new password
    const hashedPassword = await hashPassword(new_password);

    await db.query(
      'UPDATE tuition_centers SET password = ? WHERE center_id = ?',
      [hashedPassword, centerId]
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
};

/**
 * Add new student
 */
const addStudent = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const studentData = req.body;

    // Insert student
    const [result] = await db.query(
      `INSERT INTO students 
       (center_id, student_name, date_of_birth, gender, email, phone, address, 
        grade, section, roll_number, school_name, parent_name, parent_phone, 
        parent_email, enrollment_date, status, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        centerId,
        studentData.student_name,
        studentData.date_of_birth || null,
        studentData.gender || null,
        studentData.email || null,
        studentData.phone || null,
        studentData.address || null,
        studentData.grade || null,
        studentData.section || null,
        studentData.roll_number || null,
        studentData.school_name || null,
        studentData.parent_name || null,
        studentData.parent_phone || null,
        studentData.parent_email || null,
        studentData.enrollment_date || new Date(),
        studentData.status || 'active',
        studentData.notes || null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      data: {
        student_id: result.insertId,
        student_name: studentData.student_name,
        grade: studentData.grade,
        section: studentData.section,
        enrollment_date: studentData.enrollment_date || new Date(),
        status: studentData.status || 'active'
      }
    });

  } catch (error) {
    console.error('Add student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add student',
      error: error.message
    });
  }
};

/**
 * Get all students of the center
 */
const getStudents = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const { status, grade, section, page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM students WHERE center_id = ?';
    const params = [centerId];

    // Apply filters
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (grade) {
      query += ' AND grade = ?';
      params.push(grade);
    }

    if (section) {
      query += ' AND section = ?';
      params.push(section);
    }

    if (search) {
      query += ' AND (student_name LIKE ? OR roll_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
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
 * Get single student by ID
 */
const getStudentById = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const { studentId } = req.params;

    const [students] = await db.query(
      'SELECT * FROM students WHERE student_id = ? AND center_id = ?',
      [studentId, centerId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      message: 'Student details retrieved successfully',
      data: students[0]
    });

  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve student',
      error: error.message
    });
  }
};

/**
 * Update student details
 */
const updateStudent = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const { studentId } = req.params;
    const updates = req.body;

    // Check if student belongs to this center
    const [students] = await db.query(
      'SELECT student_id FROM students WHERE student_id = ? AND center_id = ?',
      [studentId, centerId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Build dynamic update query
    const allowedFields = [
      'student_name', 'date_of_birth', 'gender', 'email', 'phone', 'address',
      'grade', 'section', 'roll_number', 'school_name', 'parent_name',
      'parent_phone', 'parent_email', 'status', 'notes'
    ];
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

    params.push(studentId);

    await db.query(
      `UPDATE students SET ${updateFields.join(', ')} WHERE student_id = ?`,
      params
    );

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: {
        student_id: studentId
      }
    });

  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update student',
      error: error.message
    });
  }
};

/**
 * Delete student
 */
const deleteStudent = async (req, res) => {
  try {
    const centerId = req.user.userId;
    const { studentId } = req.params;

    // Check if student belongs to this center
    const [students] = await db.query(
      'SELECT student_id FROM students WHERE student_id = ? AND center_id = ?',
      [studentId, centerId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Delete student
    await db.query('DELETE FROM students WHERE student_id = ?', [studentId]);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });

  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete student',
      error: error.message
    });
  }
};

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  changePassword,
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
