import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { connectDatabase, isMongoConnected } from './config/db.js';
import authRoutes from './routes/auth.js';
import translationRoutes from './routes/translations.js';
import lessonRoutes from './routes/lessons.js';
import aiProxyRoutes from './routes/aiProxy.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5050;

app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'] : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '25mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AI Sign Language Translator API',
    author: 'Farhan Ali',
    course: 'Modern Website Development',
    institute: 'Saylani Welfare International Trust',
    databaseMode: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/translations', translationRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/ai', aiProxyRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function start() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`[Server] AI Sign Language Translator running on http://localhost:${PORT}`);
  });
}

start();
