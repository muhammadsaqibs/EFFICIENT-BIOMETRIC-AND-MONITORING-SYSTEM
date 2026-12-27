const mongoose = require('mongoose');

const facialEncodingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // Each user has only one registered face encoding
    },
    // The actual facial encoding (128-dimensional vector from Python AI)
    // Stored as array of numbers for face matching calculations
    encoding: {
      type: [Number], // Array of 128 numbers (128-D face encoding)
      required: [true, 'Facial encoding is required'],
      validate: {
        validator: function (arr) {
          return arr.length === 128; // Must be 128-dimensional
        },
        message: 'Facial encoding must have exactly 128 dimensions',
      },
    },
    // Original face image used for encoding (path to stored file)
    faceImagePath: {
      type: String,
      required: true,
    },
    // ID card image path (used during registration)
    idCardImagePath: {
      type: String,
      default: null,
    },
    // Model/Algorithm version used for encoding
    modelVersion: {
      type: String,
      default: 'facenet_v1.0',
    },
    // Registration status
    isVerified: {
      type: Boolean,
      default: false,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    // Track verification performance
    successfulVerifications: {
      type: Number,
      default: 0,
    },
    failedVerifications: {
      type: Number,
      default: 0,
    },
    lastVerificationTime: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('FacialEncoding', facialEncodingSchema);
