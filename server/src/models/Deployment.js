const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service reference is required'],
    },
    version: {
      type: String,
      required: [true, 'Version is required'],
      trim: true,
      maxlength: [60, 'Version must be at most 60 characters'],
    },
    environment: {
      type: String,
      required: [true, 'Environment is required'],
      enum: {
        values: ['dev', 'staging', 'production'],
        message: 'Environment must be dev, staging, or production',
      },
    },
    deployedBy: {
      type: String,
      required: [true, 'Deployed by is required'],
      trim: true,
      maxlength: [100, 'Deployed by must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['success', 'failed', 'rolled_back'],
        message: 'Status must be success, failed, or rolled_back',
      },
      default: 'success',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes must be at most 1000 characters'],
    },
    deployedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

deploymentSchema.index({ deployedAt: -1, status: 1, service: 1 });

module.exports = mongoose.model('Deployment', deploymentSchema);
