const mongoose = require('mongoose');

const suspiciousFaceSchema = new mongoose.Schema(
  {
    // The registered user who was matched with
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
    },
    // Path to the stored suspicious face image (PNG)
    imagePath: {
      type: String,
      required: [true, 'Image path is required'],
    },
    imageSize: {
      type: Number, // bytes
      default: null,
    },
    // Face matching data
    confidenceScore: {
      type: Number, // 0-100, should be < 80 (threshold)
      required: true,
      min: 0,
      max: 100,
    },
    attemptNumber: {
      type: Number, // Which failed attempt (1, 2, or 3)
      enum: [1, 2, 3],
      default: 1,
    },
    // Session data when caught
    sessionStartTime: {
      type: Date,
      default: null,
    },
    detectionTime: {
      type: Date,
      default: Date.now,
      index: true,
    },
    // Admin review status
    isReviewed: {
      type: Boolean,
      default: false,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewDate: {
      type: Date,
      default: null,
    },
    reviewNotes: {
      type: String,
      default: null,
    },
    // Threat level assessment
    threatLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    // Reports and follow-up
    isReported: {
      type: Boolean,
      default: false,
    },
    reportedDate: {
      type: Date,
      default: null,
    },
    reportDetails: {
      type: String,
      default: null,
    },
    // Archival/Deletion
    isArchived: {
      type: Boolean,
      default: false,
    },
    archivedDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound indexes for efficient queries
suspiciousFaceSchema.index({ userId: 1, detectionTime: -1 });
suspiciousFaceSchema.index({ detectionTime: -1, threatLevel: 1 });
suspiciousFaceSchema.index({ isReviewed: 1, detectionTime: -1 });

module.exports = mongoose.model('SuspiciousFace', suspiciousFaceSchema);
