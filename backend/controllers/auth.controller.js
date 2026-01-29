// controllers/auth.controller.js
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const db = require('../config/database');

/**
 * Admin Login
 */
const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find admin by username
    const [admins] = await db.query(
      'SELECT * FROM admins WHERE username = ?',
      [username]
    );

    if (admins.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    const admin = admins[0];

    // Verify password
    const isPasswordValid = await comparePassword(password, admin.password);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken({
      userId: admin.admin_id,
      role: 'admin',
      email: admin.email,
      name: admin.full_name
    });

    // Remove password from response
    delete admin.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

/**
 * Tuition Center Login
 */
const centerLogin = async (req, res) => {
  try {
    const { user_id, password } = req.body;

    // Find center by user_id
    const [centers] = await db.query(
      'SELECT * FROM tuition_centers WHERE user_id = ?',
      [user_id]
    );

    if (centers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tuition center not found'
      });
    }

    const center = centers[0];

    // Check if account is approved
    if (center.registration_status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not approved yet. Please wait for admin approval.'
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, center.password);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken({
      userId: center.center_id,
      role: 'center',
      email: center.email
    });

    // Remove password from response
    delete center.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        center: {
          center_id: center.center_id,
          center_name: center.center_name,
          email: center.email,
          user_id: center.user_id
        }
      }
    });

  } catch (error) {
    console.error('Center login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

/**
 * Tuition Center Self-Registration
 */
const centerRegister = async (req, res) => {
  try {
    const { center_name, email, phone, address, contact_person, description } = req.body;

    // Check if email already exists
    const [existing] = await db.query(
      'SELECT center_id FROM tuition_centers WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Insert new registration (pending status, no credentials yet)
    const [result] = await db.query(
      `INSERT INTO tuition_centers 
       (center_name, email, phone, address, contact_person, description, registration_status, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending', 'self')`,
      [center_name, email, phone, address, contact_person, description]
    );

    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. Admin will review and approve your account.',
      data: {
        center_id: result.insertId,
        center_name,
        email,
        registration_status: 'pending'
      }
    });

  } catch (error) {
    console.error('Center registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

module.exports = {
  adminLogin,
  centerLogin,
  centerRegister
};
