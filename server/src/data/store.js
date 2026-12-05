import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { isMongoConnected } from '../config/db.js';
import { UserModel } from '../models/User.js';
import { TranslationModel } from '../models/Translation.js';
import { LessonProgressModel } from '../models/LessonProgress.js';
import { VocabularySignModel } from '../models/VocabularySign.js';
import { TrainingVideoModel } from '../models/TrainingVideo.js';
import { AppConfigModel } from '../models/AppConfig.js';

const DEFAULT_LANGUAGE_CONFIG = {
  key: 'languages',
  defaultSignLanguage: 'PSL',
  signLanguages: [
    { code: 'PSL', name: 'Pakistan Sign Language (PSL)', enabled: true },
    { code: 'ASL', name: 'American Sign Language (ASL)', enabled: true },
    { code: 'BSL', name: 'British Sign Language (BSL)', enabled: true },
  ],
  spokenLanguages: [
    { code: 'en', name: 'English', nativeName: 'English', enabled: true },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو', enabled: true },
    { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', enabled: true },
  ],
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'local-db.json');

function ensureLocalDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify(
        {
          users: [],
          translations: [],
          lessonProgress: [],
          vocabulary: [],
          trainingVideos: [],
          languageConfig: DEFAULT_LANGUAGE_CONFIG,
        },
        null,
        2
      ),
      'utf-8'
    );
  }
}

function readLocalDb() {
  ensureLocalDb();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      translations: Array.isArray(parsed.translations) ? parsed.translations : [],
      lessonProgress: Array.isArray(parsed.lessonProgress) ? parsed.lessonProgress : [],
      vocabulary: Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [],
      trainingVideos: Array.isArray(parsed.trainingVideos) ? parsed.trainingVideos : [],
      languageConfig: parsed.languageConfig || DEFAULT_LANGUAGE_CONFIG,
    };
  } catch {
    return {
      users: [],
      translations: [],
      lessonProgress: [],
      vocabulary: [],
      trainingVideos: [],
      languageConfig: DEFAULT_LANGUAGE_CONFIG,
    };
  }
}

function writeLocalDb(data) {
  ensureLocalDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  plain.id = String(plain._id || plain.id);
  return plain;
}

export const UserStore = {
  async findByEmail(email) {
    const normalized = String(email).toLowerCase().trim();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: normalized });
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    return normalizeDoc(db.users.find((u) => u.email === normalized) || null);
  },

  async findById(id) {
    if (isMongoConnected()) {
      const doc = await UserModel.findById(id).catch(() => null);
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    return normalizeDoc(db.users.find((u) => u._id === id || u.id === id) || null);
  },

  async create(payload) {
    if (isMongoConnected()) {
      const doc = await UserModel.create(payload);
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const user = {
      _id: id,
      id,
      name: payload.name,
      email: String(payload.email).toLowerCase().trim(),
      passwordHash: payload.passwordHash,
      role: payload.role || 'learner',
      preferredVoice: payload.preferredVoice || '',
      speechRate: payload.speechRate ?? 1.0,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    writeLocalDb(db);
    return normalizeDoc(user);
  },

  async updatePreferences(id, updates) {
    if (isMongoConnected()) {
      const doc = await UserModel.findByIdAndUpdate(id, updates, { new: true });
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const idx = db.users.findIndex((u) => u._id === id || u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updates, updatedAt: new Date().toISOString() };
    writeLocalDb(db);
    return normalizeDoc(db.users[idx]);
  },
};

export const TranslationStore = {
  async listByUser(userId, { search = '', mode = '', favoritesOnly = false } = {}) {
    if (isMongoConnected()) {
      const query = { userId };
      if (mode && mode !== 'all') query.mode = mode;
      if (favoritesOnly) query.isFavorite = true;
      if (search) {
        query.$or = [
          { text: { $regex: search, $options: 'i' } },
          { urduText: { $regex: search, $options: 'i' } },
          { sindhiText: { $regex: search, $options: 'i' } },
        ];
      }
      const docs = await TranslationModel.find(query).sort({ createdAt: -1 }).limit(200);
      return docs.map(normalizeDoc);
    }

    const db = readLocalDb();
    const lowerSearch = search.toLowerCase();
    return db.translations
      .filter((item) => {
        if (item.userId !== userId) return false;
        if (mode && mode !== 'all' && item.mode !== mode) return false;
        if (favoritesOnly && !item.isFavorite) return false;
        if (lowerSearch) {
          const hay = `${item.text} ${item.urduText || ''} ${item.sindhiText || ''}`.toLowerCase();
          if (!hay.includes(lowerSearch)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 200)
      .map(normalizeDoc);
  },

  async create(payload) {
    if (isMongoConnected()) {
      const doc = await TranslationModel.create(payload);
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const item = {
      _id: id,
      id,
      userId: payload.userId,
      text: payload.text,
      urduText: payload.urduText || '',
      sindhiText: payload.sindhiText || '',
      outputLanguage: payload.outputLanguage || 'all',
      signs: payload.signs || [],
      mode: payload.mode || 'phrases',
      confidence: payload.confidence ?? 0.9,
      source: payload.source || 'webcam',
      isFavorite: Boolean(payload.isFavorite),
      createdAt: now,
      updatedAt: now,
    };
    db.translations.push(item);
    writeLocalDb(db);
    return normalizeDoc(item);
  },

  async toggleFavorite(id, userId) {
    if (isMongoConnected()) {
      const doc = await TranslationModel.findOne({ _id: id, userId });
      if (!doc) return null;
      doc.isFavorite = !doc.isFavorite;
      await doc.save();
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const idx = db.translations.findIndex((t) => (t._id === id || t.id === id) && t.userId === userId);
    if (idx === -1) return null;
    db.translations[idx].isFavorite = !db.translations[idx].isFavorite;
    db.translations[idx].updatedAt = new Date().toISOString();
    writeLocalDb(db);
    return normalizeDoc(db.translations[idx]);
  },

  async deleteOne(id, userId) {
    if (isMongoConnected()) {
      const res = await TranslationModel.findOneAndDelete({ _id: id, userId });
      return Boolean(res);
    }
    const db = readLocalDb();
    const prevLen = db.translations.length;
    db.translations = db.translations.filter((t) => !((t._id === id || t.id === id) && t.userId === userId));
    if (db.translations.length === prevLen) return false;
    writeLocalDb(db);
    return true;
  },

  async clearAll(userId) {
    if (isMongoConnected()) {
      const res = await TranslationModel.deleteMany({ userId });
      return res.deletedCount || 0;
    }
    const db = readLocalDb();
    const prevLen = db.translations.length;
    db.translations = db.translations.filter((t) => t.userId !== userId);
    writeLocalDb(db);
    return prevLen - db.translations.length;
  },
};

export const LessonProgressStore = {
  async listByUser(userId) {
    if (isMongoConnected()) {
      const docs = await LessonProgressModel.find({ userId });
      return docs.map(normalizeDoc);
    }
    const db = readLocalDb();
    return db.lessonProgress.filter((p) => p.userId === userId).map(normalizeDoc);
  },

  async upsert(userId, lessonId, { completed = false, confidence = 0 } = {}) {
    if (isMongoConnected()) {
      const existing = await LessonProgressModel.findOne({ userId, lessonId });
      if (existing) {
        existing.practiceCount += 1;
        existing.completed = existing.completed || completed;
        existing.bestConfidence = Math.max(existing.bestConfidence || 0, confidence);
        existing.lastPracticedAt = new Date();
        await existing.save();
        return normalizeDoc(existing);
      }
      const created = await LessonProgressModel.create({
        userId,
        lessonId,
        completed,
        practiceCount: 1,
        bestConfidence: confidence,
        lastPracticedAt: new Date(),
      });
      return normalizeDoc(created);
    }

    const db = readLocalDb();
    const now = new Date().toISOString();
    const idx = db.lessonProgress.findIndex((p) => p.userId === userId && p.lessonId === lessonId);
    if (idx !== -1) {
      const cur = db.lessonProgress[idx];
      db.lessonProgress[idx] = {
        ...cur,
        practiceCount: (cur.practiceCount || 0) + 1,
        completed: Boolean(cur.completed || completed),
        bestConfidence: Math.max(cur.bestConfidence || 0, confidence),
        lastPracticedAt: now,
        updatedAt: now,
      };
      writeLocalDb(db);
      return normalizeDoc(db.lessonProgress[idx]);
    }

    const id = crypto.randomUUID();
    const created = {
      _id: id,
      id,
      userId,
      lessonId,
      completed: Boolean(completed),
      practiceCount: 1,
      bestConfidence: confidence,
      lastPracticedAt: now,
      createdAt: now,
      updatedAt: now,
    };
    db.lessonProgress.push(created);
    writeLocalDb(db);
    return normalizeDoc(created);
  },
};

export const VocabularyStore = {
  async list({ category = '', signLanguage = '' } = {}) {
    if (isMongoConnected()) {
      const query = {};
      if (category && category !== 'All') query.category = category;
      if (signLanguage && signLanguage !== 'All') query.signLanguage = signLanguage;
      const docs = await VocabularySignModel.find(query).sort({ createdAt: -1 });
      return docs.map(normalizeDoc);
    }
    const db = readLocalDb();
    return db.vocabulary
      .filter((v) => {
        if (category && category !== 'All' && v.category !== category) return false;
        if (signLanguage && signLanguage !== 'All' && v.signLanguage !== signLanguage) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(normalizeDoc);
  },

  async create(payload) {
    if (isMongoConnected()) {
      const doc = await VocabularySignModel.create(payload);
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const item = { _id: id, id, ...payload, createdAt: now, updatedAt: now };
    db.vocabulary.push(item);
    writeLocalDb(db);
    return normalizeDoc(item);
  },

  async deleteOne(id) {
    if (isMongoConnected()) {
      const res = await VocabularySignModel.findByIdAndDelete(id);
      return Boolean(res);
    }
    const db = readLocalDb();
    const prevLen = db.vocabulary.length;
    db.vocabulary = db.vocabulary.filter((v) => v._id !== id && v.id !== id);
    if (db.vocabulary.length === prevLen) return false;
    writeLocalDb(db);
    return true;
  },
};

export const TrainingVideoStore = {
  async list() {
    if (isMongoConnected()) {
      const docs = await TrainingVideoModel.find().sort({ createdAt: -1 });
      return docs.map(normalizeDoc);
    }
    const db = readLocalDb();
    return db.trainingVideos
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(normalizeDoc);
  },

  async create(payload) {
    if (isMongoConnected()) {
      const doc = await TrainingVideoModel.create(payload);
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const item = { _id: id, id, ...payload, createdAt: now, updatedAt: now };
    db.trainingVideos.push(item);
    writeLocalDb(db);
    return normalizeDoc(item);
  },

  async updateStatus(id, status) {
    if (isMongoConnected()) {
      const doc = await TrainingVideoModel.findByIdAndUpdate(id, { status }, { new: true });
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const idx = db.trainingVideos.findIndex((v) => v._id === id || v.id === id);
    if (idx === -1) return null;
    db.trainingVideos[idx].status = status;
    db.trainingVideos[idx].updatedAt = new Date().toISOString();
    writeLocalDb(db);
    return normalizeDoc(db.trainingVideos[idx]);
  },

  async deleteOne(id) {
    if (isMongoConnected()) {
      const doc = await TrainingVideoModel.findByIdAndDelete(id);
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    const idx = db.trainingVideos.findIndex((v) => v._id === id || v.id === id);
    if (idx === -1) return null;
    const [removed] = db.trainingVideos.splice(idx, 1);
    writeLocalDb(db);
    return normalizeDoc(removed);
  },
};

export const ConfigStore = {
  async getLanguages() {
    if (isMongoConnected()) {
      let doc = await AppConfigModel.findOne({ key: 'languages' });
      if (!doc) {
        doc = await AppConfigModel.create(DEFAULT_LANGUAGE_CONFIG);
      }
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    return db.languageConfig || DEFAULT_LANGUAGE_CONFIG;
  },

  async updateLanguages(updates) {
    if (isMongoConnected()) {
      const doc = await AppConfigModel.findOneAndUpdate(
        { key: 'languages' },
        { $set: updates },
        { new: true, upsert: true }
      );
      return normalizeDoc(doc);
    }
    const db = readLocalDb();
    db.languageConfig = {
      ...(db.languageConfig || DEFAULT_LANGUAGE_CONFIG),
      ...updates,
      key: 'languages',
    };
    writeLocalDb(db);
    return db.languageConfig;
  },
};
