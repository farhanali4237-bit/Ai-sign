import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { UserStore } from '../data/store.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, __v, _id, ...safe } = user;
  return { ...safe, id: user.id };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await UserStore.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const allowedRoles = ['learner', 'deaf_hoh', 'interpreter', 'educator'];
    const safeRole = allowedRoles.includes(role) ? role : 'learner';
    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await UserStore.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      role: safeRole,
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('[Auth] Register error:', err);
    return res.status(500).json({ error: 'Failed to register account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await UserStore.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('[Auth] Login error:', err);
    return res.status(500).json({ error: 'Failed to sign in.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await UserStore.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('[Auth] Profile error:', err);
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

router.patch('/preferences', requireAuth, async (req, res) => {
  try {
    const { name, role, preferredVoice, speechRate } = req.body || {};
    const updates = {};

    if (typeof name === 'string' && name.trim().length >= 2) {
      updates.name = name.trim();
    }
    if (['learner', 'deaf_hoh', 'interpreter', 'educator'].includes(role)) {
      updates.role = role;
    }
    if (typeof preferredVoice === 'string') {
      updates.preferredVoice = preferredVoice;
    }
    if (typeof speechRate === 'number' && speechRate >= 0.5 && speechRate <= 2.0) {
      updates.speechRate = speechRate;
    }

    const updated = await UserStore.updatePreferences(req.user.id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error('[Auth] Preferences update error:', err);
    return res.status(500).json({ error: 'Failed to update preferences.' });
  }
});

export default router;
