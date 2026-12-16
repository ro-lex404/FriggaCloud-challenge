import mongoose from 'mongoose';

export const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
export const STATUSES = ['Open', 'Investigating', 'Mitigated', 'Resolved'];

const timelineEntrySchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    type: {
      type: String,
      enum: ['note', 'status_change', 'action'],
      default: 'note',
    },
    author: {
      type: String,
      required: true,
      trim: true,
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
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      index: true,
    },
    severity: {
      type: String,
      enum: SEVERITIES,
      default: 'SEV3',
      index: true,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Open',
      index: true,
    },
    assignee: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: 80,
    },
    runbook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Runbook',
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ createdAt: -1 });

export const Incident = mongoose.model('Incident', incidentSchema);
