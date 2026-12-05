import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { Router } from 'express';
import { ConfigStore, TrainingVideoStore, VocabularyStore } from '../data/store.js';
import { optionalAuth } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, '../../uploads/training-videos');

const BUILT_IN_CATEGORIES = [
  'Greetings',
  'Family',
  'Food and drinks',
  'Education',
  'Health',
  'Emergency',
  'Questions',
  'Emotions',
  'Daily activities',
  'Directions',
  'Numbers',
  'Alphabet',
  'Common conversations',
];

const router = Router();
router.use(optionalAuth);

router.get('/vocabulary', async (req, res) => {
  try {
    const { category = 'All', signLanguage = 'All' } = req.query;
    const items = await VocabularyStore.list({
      category: String(category),
      signLanguage: String(signLanguage),
    });
    const customCategories = items.map((i) => i.category).filter(Boolean);
    const categories = Array.from(new Set([...BUILT_IN_CATEGORIES, ...customCategories]));
    return res.json({ items, categories });
  } catch (err) {
    console.error('[Admin] Vocabulary list error:', err);
    return res.status(500).json({ error: 'Failed to load vocabulary.' });
  }
});

router.post('/vocabulary', async (req, res) => {
  try {
    const {
      name,
      category = 'Common conversations',
      signLanguage = 'PSL',
      bodyRegion = 'holistic',
      en,
      ur = '',
      sd = '',
      urSpeak = '',
      sdSpeak = '',
      emoji = '🤟',
      color = '#0d9488',
      hint = '',
      keywords = [],
    } = req.body || {};

    if (!name || !String(name).trim() || !en || !String(en).trim()) {
      return res.status(400).json({ error: 'Sign name and English meaning are required.' });
    }

    const item = await VocabularyStore.create({
      name: String(name).trim(),
      category: String(category).trim() || 'Common conversations',
      signLanguage: ['PSL', 'ASL', 'BSL'].includes(signLanguage) ? signLanguage : 'PSL',
      bodyRegion: ['hand', 'two-hand', 'body', 'head', 'leg-foot', 'holistic'].includes(bodyRegion)
        ? bodyRegion
        : 'holistic',
      en: String(en).trim(),
      ur: String(ur || en).trim(),
      sd: String(sd || en).trim(),
      urSpeak: String(urSpeak || en).trim(),
      sdSpeak: String(sdSpeak || en).trim(),
      emoji: String(emoji || '🤟').slice(0, 8),
      color: String(color || '#0d9488'),
      hint: String(hint || '').trim(),
      keywords: Array.isArray(keywords)
        ? keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
        : String(keywords || name)
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean),
      createdBy: req.user?.id || 'admin',
    });

    return res.status(201).json({ item });
  } catch (err) {
    console.error('[Admin] Vocabulary create error:', err);
    return res.status(500).json({ error: 'Failed to add sign to vocabulary.' });
  }
});

router.delete('/vocabulary/:id', async (req, res) => {
  try {
    const deleted = await VocabularyStore.deleteOne(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Vocabulary sign not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    console.error('[Admin] Vocabulary delete error:', err);
    return res.status(500).json({ error: 'Failed to delete vocabulary sign.' });
  }
});

router.get('/training-videos', async (_req, res) => {
  try {
    const items = await TrainingVideoStore.list();
    return res.json({ items });
  } catch (err) {
    console.error('[Admin] Training video list error:', err);
    return res.status(500).json({ error: 'Failed to load training videos.' });
  }
});

router.post('/training-videos', async (req, res) => {
  try {
    const {
      signName,
      category = 'Common conversations',
      signLanguage = 'PSL',
      handedness = 'both',
      fileName = 'sample-sign.webm',
      mimeType = 'video/webm',
      videoBase64 = '',
      durationSec = 0,
      notes = '',
    } = req.body || {};

    if (!signName || !String(signName).trim()) {
      return res.status(400).json({ error: 'Sign label name is required.' });
    }

    let safeFileName = path.basename(String(fileName)).replace(/[^a-zA-Z0-9._-]/g, '_');
    if (!safeFileName) safeFileName = `sign-${Date.now()}.webm`;

    let videoUrl = '';
    let fileSize = 0;

    if (videoBase64 && typeof videoBase64 === 'string') {
      const base64Data = videoBase64.includes(',') ? videoBase64.split(',').pop() : videoBase64;
      const buffer = Buffer.from(base64Data, 'base64');
      fileSize = buffer.length;
      if (fileSize > 18 * 1024 * 1024) {
        return res.status(400).json({ error: 'Video file exceeds 18MB limit.' });
      }
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      const storedName = `${crypto.randomUUID().slice(0, 8)}-${safeFileName}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, storedName), buffer);
      videoUrl = `/uploads/training-videos/${storedName}`;
      safeFileName = storedName;
    }

    const item = await TrainingVideoStore.create({
      signName: String(signName).trim(),
      category: String(category).trim() || 'Common conversations',
      signLanguage: ['PSL', 'ASL', 'BSL'].includes(signLanguage) ? signLanguage : 'PSL',
      handedness: ['right', 'left', 'both'].includes(handedness) ? handedness : 'both',
      fileName: safeFileName,
      mimeType: String(mimeType || 'video/webm'),
      fileSize,
      videoUrl,
      durationSec: Number(durationSec) || 0,
      notes: String(notes || '').trim(),
      status: 'labeled',
      uploadedBy: req.user?.id || 'admin',
    });

    return res.status(201).json({ item });
  } catch (err) {
    console.error('[Admin] Training video upload error:', err);
    return res.status(500).json({ error: 'Failed to save labeled training video.' });
  }
});

router.patch('/training-videos/:id', async (req, res) => {
  try {
    const status = req.body?.status === 'verified' ? 'verified' : 'labeled';
    const item = await TrainingVideoStore.updateStatus(req.params.id, status);
    if (!item) {
      return res.status(404).json({ error: 'Training video not found.' });
    }
    return res.json({ item });
  } catch (err) {
    console.error('[Admin] Training video status update error:', err);
    return res.status(500).json({ error: 'Failed to update training video status.' });
  }
});

router.delete('/training-videos/:id', async (req, res) => {
  try {
    const removed = await TrainingVideoStore.deleteOne(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Training video not found.' });
    }
    if (removed.videoUrl) {
      const diskPath = path.join(UPLOAD_DIR, path.basename(removed.videoUrl));
      if (fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
      }
    }
    return res.json({ deleted: true });
  } catch (err) {
    console.error('[Admin] Training video delete error:', err);
    return res.status(500).json({ error: 'Failed to delete training video.' });
  }
});

router.get('/languages', async (_req, res) => {
  try {
    const config = await ConfigStore.getLanguages();
    return res.json({ config });
  } catch (err) {
    console.error('[Admin] Languages get error:', err);
    return res.status(500).json({ error: 'Failed to load language settings.' });
  }
});

router.put('/languages', async (req, res) => {
  try {
    const { defaultSignLanguage, signLanguages, spokenLanguages } = req.body || {};
    const updates = {};
    if (defaultSignLanguage && ['PSL', 'ASL', 'BSL'].includes(defaultSignLanguage)) {
      updates.defaultSignLanguage = defaultSignLanguage;
    }
    if (Array.isArray(signLanguages)) {
      updates.signLanguages = signLanguages.map((s) => ({
        code: String(s.code || '').toUpperCase(),
        name: String(s.name || ''),
        enabled: Boolean(s.enabled),
      }));
    }
    if (Array.isArray(spokenLanguages)) {
      updates.spokenLanguages = spokenLanguages.map((l) => ({
        code: String(l.code || '').toLowerCase(),
        name: String(l.name || ''),
        nativeName: String(l.nativeName || l.name || ''),
        enabled: Boolean(l.enabled),
      }));
    }

    const config = await ConfigStore.updateLanguages(updates);
    return res.json({ config });
  } catch (err) {
    console.error('[Admin] Languages update error:', err);
    return res.status(500).json({ error: 'Failed to update language settings.' });
  }
});

export default router;
