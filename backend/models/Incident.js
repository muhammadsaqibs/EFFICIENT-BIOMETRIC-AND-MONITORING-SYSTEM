const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['THREAT', 'WARNING', 'VERIFIED', 'INFO'],
      required: true,
    },
    detail: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      default: null,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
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
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, timestamp: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
