import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env';
import { authRoutes } from './routes/auth.routes';
import { reportsRoutes } from './routes/reports.routes';
import { insightsRoutes } from './routes/insights.routes';
import { errorHandler } from './middleware/error';
import { requestLogger } from './middleware/logger';

export const app = express();

app.use(helmet());
app.use(cors({
  origin: config.FRONTEND_URL,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));

app.use(requestLogger);

app.get('/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/insights', insightsRoutes);

app.use(errorHandler);
