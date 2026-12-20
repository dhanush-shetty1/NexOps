const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: [true, 'Timeline message is required'],
      trim: true,
      maxlength: [1000, 'Message must be at most 1000 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      maxlength: [160, 'Title must be at most 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description must be at most 2000 characters'],
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: {
        values: ['low', 'medium', 'high', 'critical'],
        message: 'Severity must be low, medium, high, or critical',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'investigating', 'resolved'],
        message: 'Status must be open, investigating, or resolved',
      },
      default: 'open',
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service reference is required'],
    },
    relatedDeployment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deployment',
      default: null,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
