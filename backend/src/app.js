import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

const app = express();
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);

app.use((error, _req, res, _next) => {
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: { code: 'FILE_TOO_LARGE', message: 'Files must be 5 MB or smaller.' } });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Request body must be valid JSON.' } });
  const unavailable = new Set(['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'ENETUNREACH', 'EHOSTUNREACH', '57P01', '57P02', '57P03']);
  const databaseTimedOut = error.message === 'Connection terminated due to connection timeout';
  if (unavailable.has(error.code) || databaseTimedOut) {
    console.error(`Database unavailable: ${error.code || 'CONNECTION_TIMEOUT'}`);
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Ajaia is temporarily unable to reach its document service. Please try again shortly.' } });
  }
  console.error(`Request failed: ${error.code || error.name || 'UNKNOWN_ERROR'}`);
  return res.status(500).json({ error: { code: 'DATABASE_ERROR', message: 'An unexpected server error occurred.' } });
});

export default app;
