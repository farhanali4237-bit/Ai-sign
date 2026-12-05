import mongoose from 'mongoose';

let mongoConnected = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai_sign_translator';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    mongoConnected = true;
    console.log(`[DB] Connected to MongoDB: ${uri}`);
  } catch (err) {
    mongoConnected = false;
    console.warn(
      `[DB] MongoDB not reachable (${err.message}). Running with persistent local JSON datastore fallback (server/data/local-db.json).`
    );
  }
}

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}
