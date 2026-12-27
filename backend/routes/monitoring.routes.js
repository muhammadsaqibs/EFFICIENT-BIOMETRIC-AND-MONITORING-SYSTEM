const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { verifyToken, verifyAdmin, asyncHandler } = require('../middleware/auth');
const SuspiciousFace = require('../models/SuspiciousFace');
const Event = require('../models/Event');
const User = require('../models/User');
const Alert = require('../models/Alert');
const Incident = require('../models/Incident');
const MonitoringLog = require('../models/MonitoringLog');

const router = express.Router();

// ========================
// GET DASHBOARD STATISTICS (Admin only)
// ========================
router.get(
  '/stats',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const { dateFrom, dateTo } = req.query;

    // Build filter
    const dateFilter = {};
    if (dateFrom || dateTo) {
      dateFilter.timestamp = {};
      if (dateFrom) dateFilter.timestamp.$gte = new Date(dateFrom);
      if (dateTo) dateFilter.timestamp.$lte = new Date(dateTo);
    }

    // Get statistics
    const totalUsers = await User.countDocuments();
    const activeSince = new Date(Date.now() - 5 * 60 * 1000);
    const activeSessions = await Event.distinct('userId', { timestamp: { $gte: activeSince } });
    const totalSecurityAlerts = await Alert.countDocuments(dateFilter);
    const unreviewedAlerts = await Alert.countDocuments({
      ...dateFilter,
      severity: 'HIGH',
    });

    const highThreatAlerts = await Alert.countDocuments({
      ...dateFilter,
      severity: 'HIGH',
    });

    const failedVerifications = await Event.countDocuments({
      ...dateFilter,
      status: 'INVALID',
    });

    const dbReadyState = mongoose.connection.readyState;
    const dbStatus = dbReadyState === 1 ? 'online' : 'offline';
    const dbHealth = dbReadyState === 1 ? 100 : 0;

    res.status(200).json({
      success: true,
      statistics: {
        totalUsers: totalUsers,
        activeSessions: activeSessions.length,
        securityAlerts: totalSecurityAlerts,
        unreviewedAlerts: unreviewedAlerts,
        highThreatAlerts: highThreatAlerts,
        failedVerifications: failedVerifications,
        dbHealth: dbHealth,
        systemStatus: {
          api: 'online',
          database: dbStatus,
          pythonEngine: 'unknown',
          uptimeSeconds: Math.floor(process.uptime()),
        },
      },
    });
  })
);

// ========================
// GET SYSTEM ALERTS (Admin only)
// ========================
router.get(
  '/alerts',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const { limit = 20 } = req.query;

    const alerts = await Alert.find()
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .exec();

    res.status(200).json({
      success: true,
      alerts: alerts,
      total: alerts.length,
    });
  })
);

// ========================
// GET INCIDENTS (Admin only)
// ========================
router.get(
  '/incidents',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const { limit = 20, offset = 0 } = req.query;

    const incidents = await Incident.find()
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .exec();

    const total = await Incident.countDocuments();

    res.status(200).json({
      success: true,
      incidents,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  })
);

// ========================
// GET MONITORING LOGS (Admin only)
// ========================
router.get(
  '/logs',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const { limit = 50, offset = 0, level } = req.query;
    const filter = {};
    if (level) filter.level = level;

    const logs = await MonitoringLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .exec();

    const total = await MonitoringLog.countDocuments(filter);

    res.status(200).json({
      success: true,
      logs,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  })
);

// ========================
// GET SUSPICIOUS FACES (Admin only)
// ========================
router.get(
  '/suspicious-faces',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const { limit = 30, offset = 0, userId, threatLevel, isReviewed, dateFrom, dateTo } = req.query;

    // Build filter
    const filter = {};
    if (userId) filter.userId = userId;
    if (threatLevel) filter.threatLevel = threatLevel;
    if (isReviewed !== undefined) filter.isReviewed = isReviewed === 'true';
    if (dateFrom || dateTo) {
      filter.detectionTime = {};
      if (dateFrom) filter.detectionTime.$gte = new Date(dateFrom);
      if (dateTo) filter.detectionTime.$lte = new Date(dateTo);
    }

    const faces = await SuspiciousFace.find(filter)
      .populate('userId', 'username email')
      .sort({ detectionTime: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .exec();

    const total = await SuspiciousFace.countDocuments(filter);

    // Add file URLs for frontend image display
    const facesWithUrls = faces.map((face) => ({
      id: face._id,
      userId: face.userId._id,
      username: face.userId.username,
      imageUrl: `/uploads/suspicious-faces/${path.basename(face.imagePath)}`,
      imagePath: face.imagePath,
      confidenceScore: face.confidenceScore,
      attemptNumber: face.attemptNumber,
      detectionTime: face.detectionTime,
      threatLevel: face.threatLevel,
      isReviewed: face.isReviewed,
      reviewedBy: face.reviewedBy,
      reviewDate: face.reviewDate,
      reviewNotes: face.reviewNotes,
    }));

    res.status(200).json({
      success: true,
      faces: facesWithUrls,
      pagination: {
        total: total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  })
);

// ========================
// GET SINGLE SUSPICIOUS FACE (Admin only)
// ========================
router.get(
  '/suspicious-faces/:faceId',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const face = await SuspiciousFace.findById(req.params.faceId).populate('userId', 'username email');

    if (!face) {
      return res.status(404).json({
        success: false,
        message: 'Suspicious face not found',
      });
    }

    res.status(200).json({
      success: true,
      face: {
        id: face._id,
        userId: face.userId._id,
        username: face.userId.username,
        imageUrl: `/uploads/suspicious-faces/${path.basename(face.imagePath)}`,
        imagePath: face.imagePath,
        confidenceScore: face.confidenceScore,
        attemptNumber: face.attemptNumber,
        detectionTime: face.detectionTime,
        threatLevel: face.threatLevel,
        isReviewed: face.isReviewed,
        reviewedBy: face.reviewedBy,
        reviewDate: face.reviewDate,
        reviewNotes: face.reviewNotes,
      },
    });
  })
);

// ========================
// UPDATE SUSPICIOUS FACE REVIEW (Admin only)
// ========================
router.put(
  '/suspicious-faces/:faceId/review',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const { notes, threatLevel } = req.body;

    const face = await SuspiciousFace.findByIdAndUpdate(
      req.params.faceId,
      {
        isReviewed: true,
        reviewedBy: req.userId,
        reviewDate: new Date(),
        reviewNotes: notes || null,
        threatLevel: threatLevel || face.threatLevel,
      },
      { new: true }
    );

    if (!face) {
      return res.status(404).json({
        success: false,
        message: 'Suspicious face not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review updated',
      face: face,
    });
  })
);

// ========================
// DELETE SUSPICIOUS FACE (Admin only)
// ========================
router.delete(
  '/suspicious-faces/:faceId',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const face = await SuspiciousFace.findById(req.params.faceId);

    if (!face) {
      return res.status(404).json({
        success: false,
        message: 'Suspicious face not found',
      });
    }

    // Delete the image file if it exists
    if (face.imagePath && fs.existsSync(face.imagePath)) {
      fs.unlink(face.imagePath, (err) => {
        if (err) console.error('Error deleting image:', err);
      });
    }

    // Delete the database record
    await SuspiciousFace.findByIdAndDelete(req.params.faceId);

    res.status(200).json({
      success: true,
      message: 'Suspicious face deleted',
    });
  })
);

// ========================
// GET SUSPICIOUS FACE IMAGE (Serve image file)
// ========================
router.get(
  '/suspicious-faces/:faceId/image',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const face = await SuspiciousFace.findById(req.params.faceId);

    if (!face || !face.imagePath) {
      return res.status(404).json({
        success: false,
        message: 'Image not found',
      });
    }

    // Check if file exists
    if (!fs.existsSync(face.imagePath)) {
      return res.status(404).json({
        success: false,
        message: 'Image file not found on disk',
      });
    }

    // Send file
    res.sendFile(face.imagePath);
  })
);

module.exports = router;
