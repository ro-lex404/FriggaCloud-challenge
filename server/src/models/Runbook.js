import mongoose from 'mongoose';

const runbookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      index: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    steps: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Runbook must contain at least one troubleshooting step',
      },
    },
    tags: {
      type: [String],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

runbookSchema.index({ title: 'text', summary: 'text', service: 'text', tags: 'text' });

export const Runbook = mongoose.model('Runbook', runbookSchema);
