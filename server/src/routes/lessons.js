import { Router } from 'express';
import { LESSONS } from '../data/lessonsData.js';
import { LessonProgressStore } from '../data/store.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    let progressMap = new Map();
    if (req.user?.id) {
      const progress = await LessonProgressStore.listByUser(req.user.id);
      progressMap = new Map(progress.map((p) => [p.lessonId, p]));
    }

    const lessons = LESSONS.map((lesson) => {
      const p = progressMap.get(lesson.id);
      return {
        ...lesson,
        progress: p
          ? {
              completed: Boolean(p.completed),
              practiceCount: p.practiceCount || 0,
              bestConfidence: p.bestConfidence || 0,
              lastPracticedAt: p.lastPracticedAt,
            }
          : {
              completed: false,
              practiceCount: 0,
              bestConfidence: 0,
              lastPracticedAt: null,
            },
      };
    });

    const completedCount = lessons.filter((l) => l.progress.completed).length;

    return res.json({
      lessons,
      stats: {
        total: lessons.length,
        completed: completedCount,
      },
    });
  } catch (err) {
    console.error('[Lessons] List error:', err);
    return res.status(500).json({ error: 'Failed to fetch lessons.' });
  }
});

router.post('/:id/practice', requireAuth, async (req, res) => {
  try {
    const lesson = LESSONS.find((l) => l.id === req.params.id);
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found.' });
    }

    const { completed = true, confidence = 0.9 } = req.body || {};
    const record = await LessonProgressStore.upsert(req.user.id, lesson.id, {
      completed: Boolean(completed),
      confidence: Math.min(1, Math.max(0, Number(confidence) || 0)),
    });

    return res.json({ progress: record });
  } catch (err) {
    console.error('[Lessons] Practice update error:', err);
    return res.status(500).json({ error: 'Failed to record lesson practice.' });
  }
});

export default router;
