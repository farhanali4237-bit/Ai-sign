import mongoose from 'mongoose';

const vocabularySignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'Common conversations',
    },
    signLanguage: {
      type: String,
      enum: ['PSL', 'ASL', 'BSL'],
      default: 'PSL',
    },
    bodyRegion: {
      type: String,
      enum: ['hand', 'two-hand', 'body', 'head', 'leg-foot', 'holistic'],
      default: 'holistic',
    },
    en: { type: String, required: true, trim: true, maxlength: 200 },
    ur: { type: String, default: '', trim: true, maxlength: 200 },
    sd: { type: String, default: '', trim: true, maxlength: 200 },
    urSpeak: { type: String, default: '', trim: true, maxlength: 200 },
    sdSpeak: { type: String, default: '', trim: true, maxlength: 200 },
    emoji: { type: String, default: '🤟', maxlength: 16 },
    color: { type: String, default: '#0d9488', maxlength: 24 },
    hint: { type: String, default: '', maxlength: 300 },
    keywords: { type: [String], default: [] },
    createdBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

export const VocabularySignModel = mongoose.model('VocabularySign', vocabularySignSchema);
