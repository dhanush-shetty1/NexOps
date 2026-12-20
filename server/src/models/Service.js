const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Service name must be at most 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description must be at most 500 characters'],
    },
    environment: {
      type: String,
      required: [true, 'Environment is required'],
      enum: {
        values: ['dev', 'staging', 'production'],
        message: 'Environment must be dev, staging, or production',
      },
      default: 'production',
    },
    owner: {
      type: String,
      required: [true, 'Owner is required'],
      trim: true,
      maxlength: [100, 'Owner must be at most 100 characters'],
    },
    repoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['healthy', 'degraded', 'down'],
        message: 'Status must be healthy, degraded, or down',
      },
      default: 'healthy',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
