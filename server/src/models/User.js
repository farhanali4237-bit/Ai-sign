import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['learner', 'deaf_hoh', 'interpreter', 'educator'],
      default: 'learner',
    },
    preferredVoice: {
      type: String,
      default: '',
    },
    speechRate: {
      type: Number,
      default: 1.0,
      min: 0.5,
      max: 2.0,
    },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model('User', userSchema);
