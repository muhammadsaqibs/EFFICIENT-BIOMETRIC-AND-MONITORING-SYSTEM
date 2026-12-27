const express = require('express');
const { verifyToken, asyncHandler } = require('../middleware/auth');
const Event = require('../models/Event');
const User = require('../models/User');
const Alert = require('../models/Alert');
const Incident = require('../models/Incident');
const MonitoringLog = require('../models/MonitoringLog');
const { getIo } = require('../socket');

const router = express.Router();

// ========================
// LOG EVENT (Called after every verification)
// ========================
router.post(
  '/log-event',
  verifyToken,
  asyncHandler(async (req, res) => {
    const { userId, status, confidence, timestamp } = req.body;

    // Get user info
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Map status to event type
    const eventTypeMap = {
      'VALID': 'FACE_VERIFIED',
      'INVALID': 'FACE_NOT_MATCHED',
      'NO_FACE': 'NO_FACE_DETECTED',
      'ERROR': 'SYSTEM_ERROR',
    };

    try {
      const event = new Event({
        userId: userId,
        username: user.username,
        eventType: eventTypeMap[status] || 'SYSTEM_ERROR',
        status: status,
        confidenceScore: confidence,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      await event.save();

      const logLevelMap = {
        'VALID': 'INFO',
        'INVALID': 'ALERT',
        'NO_FACE': 'WARN',
        'ERROR': 'ALERT',
      };

      const logEntry = await MonitoringLog.create({
        level: logLevelMap[status] || 'INFO',
        message: `Verification ${status} for ${user.username}`,
        userId: userId,
        username: user.username,
        metadata: {
          confidence: confidence,
          eventType: eventTypeMap[status],
        },
        timestamp: timestamp ? new Date(timestamp) : new Date(),
      });

      let alertEntry = null;
      let incidentEntry = null;

      if (status === 'INVALID' || status === 'ERROR' || status === 'NO_FACE') {
        alertEntry = await Alert.create({
          type: status === 'INVALID' ? 'FAILED_VERIFICATION' : status === 'NO_FACE' ? 'NO_FACE_DETECTED' : 'SYSTEM',
          severity: status === 'INVALID' ? 'MEDIUM' : status === 'NO_FACE' ? 'HIGH' : 'HIGH',
          message: status === 'NO_FACE'
            ? `No face detected for ${user.username} - Session locked`
            : status === 'INVALID'
            ? `Failed verification for ${user.username}`
            : `System error during verification for ${user.username}`,
          userId: userId,
          username: user.username,
          metadata: { confidence: confidence },
        });

        incidentEntry = await Incident.create({
          status: status === 'NO_FACE' ? 'WARNING' : status === 'INVALID' ? 'WARNING' : 'THREAT',
          detail: alertEntry.message,
          action: status === 'NO_FACE' ? 'Session Locked' : status === 'INVALID' ? 'Monitoring Active' : 'Investigation Required',
          severity: status === 'NO_FACE' ? 'medium' : status === 'INVALID' ? 'medium' : 'high',
          userId: userId,
          username: user.username,
        });
      } else if (status === 'VALID') {
        incidentEntry = await Incident.create({
          status: 'VERIFIED',
          detail: `Face verified for ${user.username}`,
          action: 'Access Granted',
          severity: 'low',
          userId: userId,
          username: user.username,
        });
      }

      try {
        const io = getIo();
        io.emit('logs:new', logEntry);
        if (alertEntry) io.emit('alerts:new', alertEntry);
        if (incidentEntry) io.emit('incidents:new', incidentEntry);
      } catch (err) {
        console.error('Socket emit error:', err.message);
      }

      res.status(201).json({
        success: true,
        message: 'Event logged successfully',
        eventId: event._id,
      });
    } catch (error) {
      console.error('Event logging error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to log event',
        error: error.message,
      });
    }
  })
);

// ========================
// GET USER EVENTS (By userId)
// ========================
router.get(
  '/events/user/:userId',
  verifyToken,
  asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    // Ensure user can only access their own events (except admin)
    if (req.userId !== userId && req.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const events = await Event.find({ userId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .exec();

    const total = await Event.countDocuments({ userId });

    res.status(200).json({
      success: true,
      events: events,
      pagination: {
        total: total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  })
);

// ========================
// GET ALL EVENTS (Admin only)
// ========================
router.get(
  '/events/all',
  verifyToken,
  asyncHandler(async (req, res) => {
    // Check if admin
    if (req.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.',
      });
    }

    const { limit = 100, offset = 0, status, userId, dateFrom, dateTo } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (userId) filter.userId = userId;
    if (dateFrom || dateTo) {
      filter.timestamp = {};
      if (dateFrom) filter.timestamp.$gte = new Date(dateFrom);
      if (dateTo) filter.timestamp.$lte = new Date(dateTo);
    }

    const events = await Event.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .exec();

    const total = await Event.countDocuments(filter);

    res.status(200).json({
      success: true,
      events: events,
      pagination: {
        total: total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  })
);

// ========================
// GET EVENT STATISTICS
// ========================
router.get(
  '/events/stats',
  verifyToken,
  asyncHandler(async (req, res) => {
    // Check if admin
    if (req.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.',
      });
    }

    const { dateFrom, dateTo } = req.query;

    // Build filter
    const filter = {};
    if (dateFrom || dateTo) {
      filter.timestamp = {};
      if (dateFrom) filter.timestamp.$gte = new Date(dateFrom);
      if (dateTo) filter.timestamp.$lte = new Date(dateTo);
    }

    // Get statistics
    const stats = await Event.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$confidenceScore' },
        },
      },
    ]);

    const totalEvents = await Event.countDocuments(filter);

    res.status(200).json({
      success: true,
      statistics: stats,
      totalEvents: totalEvents,
    });
  })
);

module.exports = router;
