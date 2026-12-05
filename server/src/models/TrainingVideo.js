import mongoose from 'mongoose';

const trainingVideoSchema = new mongoose.Schema(
  {
    signName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      default: 'Common conversations',
      trim: true,
    },
    signLanguage: {
      type: String,
      enum: ['PSL', 'ASL', 'BSL'],
      default: 'PSL',
    },
    handedness: {
      type: String,
      enum: ['right', 'left', 'both'],
      default: 'both',
    },
    fileName: { type: String, required: true },
    mimeType: { type: String, default: 'video/mp4' },
    fileSize: { type: Number, default: 0 },
    videoUrl: { type: String, default: '' },
    durationSec: { type: Number, default: 0 },
    notes: { type: String, default: '', maxlength: 400 },
    status: {
      type: String,
      enum: ['labeled', 'verified'],
      default: 'labeled',
    },
    uploadedBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

export const TrainingVideoModel = mongoose.model('TrainingVideo', trainingVideoSchema);
