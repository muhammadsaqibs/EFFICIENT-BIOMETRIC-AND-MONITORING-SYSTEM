const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Index for fast queries
    },
    username: {
      type: String,
      required: true, // Store username for easier display
    },
    eventType: {
      type: String,
      enum: ['FACE_VERIFIED', 'FACE_NOT_MATCHED', 'NO_FACE_DETECTED', 'SYSTEM_ERROR', 'LOGIN', 'LOGOUT'],
      required: true,
    },
    status: {
      type: String,
      enum: ['VALID', 'INVALID', 'NO_FACE', 'ERROR'],
      required: true,
    },
    confidenceScore: {
      type: Number, // 0-100 percentage
      min: 0,
      max: 100,
      default: null,
    },
    action: {
      type: String,
      enum: ['SESSION_ACTIVE', 'SESSION_LOCKED', 'AUTO_LOGOUT', 'SUSPICIOUS_LOGGED'],
      default: null,
    },
    details: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    responseTime: {
      type: Number, // milliseconds
      default: null,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true, // Index for time-based queries
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for efficient queries
eventSchema.index({ userId: 1, timestamp: -1 });
eventSchema.index({ status: 1, timestamp: -1 });

module.exports = mongoose.model('Event', eventSchema);
