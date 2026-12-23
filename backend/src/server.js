import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  if (!process.env.DOC_ENCRYPTION_KEY) {
    throw new Error('DOC_ENCRYPTION_KEY environment variable is required');
  }
  await connectDatabase(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`VeerSetu API running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
