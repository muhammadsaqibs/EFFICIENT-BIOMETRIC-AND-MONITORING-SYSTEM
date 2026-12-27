const jwt = require('jsonwebtoken');

// ========================
// VERIFY JWT TOKEN
// ========================
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1]; // Bearer token

    console.log('=== TOKEN VERIFICATION ===');
    console.log('Authorization header:', authHeader ? 'Present' : 'Missing');
    console.log('Token present:', !!token);

    if (!token) {
      console.log('ERROR: No token provided');
      return res.status(401).json({
        success: false,
        message: 'No token provided. Access denied.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.role = decoded.role;
    console.log('Token verified for user:', decoded.userId, 'role:', decoded.role);
    next();
  } catch (error) {
    console.error('Token verification error:', error.message);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
      error: error.message,
    });
  }
};

// ========================
// VERIFY ADMIN ROLE
// ========================
const verifyAdmin = (req, res, next) => {
  if (req.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin role required.',
    });
  }
  next();
};

// ========================
// ERROR HANDLER WRAPPER
// ========================
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  verifyToken,
  verifyAdmin,
  asyncHandler,
};
