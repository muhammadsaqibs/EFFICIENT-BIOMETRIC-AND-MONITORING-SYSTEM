const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { asyncHandler } = require('../middleware/auth');

const router = express.Router();

// ========================
// SIGNUP - Register new user
// ========================
router.post(
  '/signup',
  [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  asyncHandler(async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { username, email, password, organization } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.username === username ? 'Username already taken' : 'Email already registered',
      });
    }

    // Determine organization code (default to COMSATS)
    const orgCode = organization && organization.trim() 
      ? organization.trim().toUpperCase() 
      : 'COMSATS';

    // Create new user
    const user = new User({
      username,
      email,
      password,
      role: 'user',
      organization: orgCode,
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        organization: user.organization,
      },
    });
  })
);

// ========================
// LOGIN - Authenticate user
// ========================
router.post(
  '/login',
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  asyncHandler(async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { username, password } = req.body;

    // Find user and include password field
    const user = await User.findOne({ username }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      // Update failed login attempts
      user.failedLoginAttempts += 1;
      user.lastFailedLoginTime = new Date();
      await user.save();

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Reset failed attempts on successful login
    user.failedLoginAttempts = 0;
    user.lastLoginTime = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        organization: user.organization || 'COMSATS',
        isFaceRegistered: user.isFaceRegistered,
      },
    });
  })
);

// ========================
// GET CURRENT USER
// ========================
router.get(
  '/me',
  require('../middleware/auth').verifyToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        organization: user.organization || 'COMSATS',
        isFaceRegistered: user.isFaceRegistered,
      },
    });
  })
);

// ========================
// LOGOUT - Invalidate session
// ========================
router.post(
  '/logout',
  require('../middleware/auth').verifyToken,
  asyncHandler(async (req, res) => {
    try {
      const { getIo } = require('../socket');
      const io = getIo();

      // Emit logout event to all connected clients
      io.emit(`user:logout:${req.userId}`, {
        userId: req.userId,
        message: 'Session expired - Face verification failed',
        reason: 'FACE_VERIFICATION_FAILED'
      });

      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(200).json({
        success: true,
        message: 'Logged out',
      });
    }
  })
);

// ========================
// FORCE LOGOUT - Admin or System triggered logout
// ========================
router.post(
  '/force-logout/:userId',
  require('../middleware/auth').verifyToken,
  asyncHandler(async (req, res) => {
    try {
      const { userId } = req.params;
      const { getIo } = require('../socket');
      const io = getIo();

      // Emit force logout event
      io.emit(`user:forceLogout:${userId}`, {
        userId,
        message: 'Your session has been terminated',
        reason: 'UNAUTHORIZED_FACE_DETECTED',
        timestamp: new Date().toISOString()
      });

      res.status(200).json({
        success: true,
        message: 'User logged out forcefully',
      });
    } catch (error) {
      console.error('Force logout error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to logout user',
        error: error.message
      });
    }
  })
);

module.exports = router;
