import mongoose from 'mongoose';

const translationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    urduText: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    sindhiText: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    outputLanguage: {
      type: String,
      enum: ['en', 'ur', 'sd', 'all'],
      default: 'all',
    },
    signs: {
      type: [String],
      default: [],
    },
    mode: {
      type: String,
      enum: ['phrases', 'alphabet', 'body', 'numbers', 'holistic', 'mixed'],
      default: 'phrases',
    },
    confidence: {
      type: Number,
      default: 0.9,
      min: 0,
      max: 1,
    },
    source: {
      type: String,
      enum: ['webcam', 'simulator', 'python-ai'],
      default: 'webcam',
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const TranslationModel = mongoose.model('Translation', translationSchema);
