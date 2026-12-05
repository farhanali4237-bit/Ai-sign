import { Router } from 'express';

const router = Router();

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

router.get('/status', async (_req, res) => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const response = await fetch(`${AI_SERVICE_URL}/health`, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      return res.json({ pythonAiOnline: false, engine: 'browser-mediapipe-wasm' });
    }
    const data = await response.json();
    return res.json({ pythonAiOnline: true, engine: 'python-opencv-mediapipe', details: data });
  } catch {
    return res.json({ pythonAiOnline: false, engine: 'browser-mediapipe-wasm' });
  }
});

router.post('/predict', async (req, res) => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const response = await fetch(`${AI_SERVICE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      return res.status(502).json({ error: 'Python AI service returned an error.' });
    }
    const data = await response.json();
    return res.json(data);
  } catch {
    return res.status(503).json({
      error: 'Python OpenCV/MediaPipe service is offline. Use Browser AI mode or start ai-service.',
    });
  }
});

export default router;
