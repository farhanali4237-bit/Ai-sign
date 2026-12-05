import mongoose from 'mongoose';

const appConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'languages',
    },
    defaultSignLanguage: {
      type: String,
      enum: ['PSL', 'ASL', 'BSL'],
      default: 'PSL',
    },
    signLanguages: {
      type: [
        {
          code: String,
          name: String,
          enabled: { type: Boolean, default: true },
        },
      ],
      default: [],
    },
    spokenLanguages: {
      type: [
        {
          code: String,
          name: String,
          nativeName: String,
          enabled: { type: Boolean, default: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const AppConfigModel = mongoose.model('AppConfig', appConfigSchema);
