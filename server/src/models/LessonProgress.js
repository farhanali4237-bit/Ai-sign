import mongoose from 'mongoose';

const lessonProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    lessonId: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    practiceCount: {
      type: Number,
      default: 0,
    },
    bestConfidence: {
      type: Number,
      default: 0,
    },
    lastPracticedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

lessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const LessonProgressModel = mongoose.model('LessonProgress', lessonProgressSchema);
