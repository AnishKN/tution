// middleware/auth.js
const { verifyToken } = require('../utils/jwt');

/**
 * Middleware to authenticate JWT token
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

/**
 * Middleware to authorize admin role
 */
const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  next();
};

/**
 * Middleware to authorize tuition center role
 */
const authorizeCenter = (req, res, next) => {
  if (req.user.role !== 'center') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Tuition center privileges required.'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  authorizeAdmin,
  authorizeCenter
};
