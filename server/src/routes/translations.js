import { Router } from 'express';
import { TranslationStore } from '../data/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { search = '', mode = 'all', favoritesOnly = 'false' } = req.query;
    const items = await TranslationStore.listByUser(req.user.id, {
      search: String(search),
      mode: String(mode),
      favoritesOnly: favoritesOnly === 'true',
    });

    const totalCount = items.length;
    const favoriteCount = items.filter((i) => i.isFavorite).length;

    return res.json({ items, stats: { totalCount, favoriteCount } });
  } catch (err) {
    console.error('[Translations] List error:', err);
    return res.status(500).json({ error: 'Failed to load translation history.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      text,
      urduText = '',
      sindhiText = '',
      outputLanguage = 'all',
      signs = [],
      mode = 'phrases',
      confidence = 0.9,
      source = 'webcam',
    } = req.body || {};

    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Translated text cannot be empty.' });
    }

    const allowedModes = ['phrases', 'alphabet', 'body', 'numbers', 'holistic', 'mixed'];
    const allowedSources = ['webcam', 'simulator', 'python-ai'];
    const allowedLanguages = ['en', 'ur', 'sd', 'all'];

    const item = await TranslationStore.create({
      userId: req.user.id,
      text: String(text).trim().slice(0, 1000),
      urduText: String(urduText || '').trim().slice(0, 1000),
      sindhiText: String(sindhiText || '').trim().slice(0, 1000),
      outputLanguage: allowedLanguages.includes(outputLanguage) ? outputLanguage : 'all',
      signs: Array.isArray(signs) ? signs.slice(0, 200).map(String) : [],
      mode: allowedModes.includes(mode) ? mode : 'phrases',
      confidence: Math.min(1, Math.max(0, Number(confidence) || 0.9)),
      source: allowedSources.includes(source) ? source : 'webcam',
    });

    return res.status(201).json({ item });
  } catch (err) {
    console.error('[Translations] Create error:', err);
    return res.status(500).json({ error: 'Failed to save translation.' });
  }
});

router.patch('/:id/favorite', async (req, res) => {
  try {
    const updated = await TranslationStore.toggleFavorite(req.params.id, req.user.id);
    if (!updated) {
      return res.status(404).json({ error: 'Translation entry not found.' });
    }
    return res.json({ item: updated });
  } catch (err) {
    console.error('[Translations] Favorite toggle error:', err);
    return res.status(500).json({ error: 'Failed to update favorite status.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const removed = await TranslationStore.deleteOne(req.params.id, req.user.id);
    if (!removed) {
      return res.status(404).json({ error: 'Translation entry not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    console.error('[Translations] Delete error:', err);
    return res.status(500).json({ error: 'Failed to delete translation.' });
  }
});

router.delete('/', async (req, res) => {
  try {
    const deletedCount = await TranslationStore.clearAll(req.user.id);
    return res.json({ deletedCount });
  } catch (err) {
    console.error('[Translations] Clear error:', err);
    return res.status(500).json({ error: 'Failed to clear translation history.' });
  }
});

export default router;
