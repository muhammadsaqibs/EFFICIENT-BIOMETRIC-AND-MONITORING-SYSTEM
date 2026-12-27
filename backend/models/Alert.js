const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['SUSPICIOUS_FACE', 'FAILED_VERIFICATION', 'NO_FACE_DETECTED', 'SESSION_LOCKED', 'SYSTEM', 'SECURITY'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    message: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    username: {
      type: String,
      default: null,
    },
    organization: {
      type: String,
      default: 'COMSATS',
      index: true,
    },
    source: {
      type: String,
      default: 'system',
    },
    metadata: {
      type: Object,
      default: null,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

alertSchema.index({ severity: 1, timestamp: -1 });

module.exports = mongoose.model('Alert', alertSchema);
