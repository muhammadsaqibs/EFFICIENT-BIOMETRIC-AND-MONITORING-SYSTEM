const mongoose = require('mongoose');

const monitoringLogSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      enum: ['INFO', 'WARN', 'ALERT', 'THREAT'],
      default: 'INFO',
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

monitoringLogSchema.index({ level: 1, timestamp: -1 });

module.exports = mongoose.model('MonitoringLog', monitoringLogSchema);
