import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config.js';
import { authRouter } from './routes/auth.js';
import { availabilityRouter } from './routes/availability.js';
import { bookingsRouter } from './routes/bookings.js';
import { adminRouter } from './routes/admin.js';
import { authLimiter, bookingLimiter } from './middleware/rateLimit.js';
import { notFoundHandler, errorHandler } from './middleware/error.js';
import { getConfigHandler } from './controllers/availability.controller.js';
import { asyncHandler } from './utils/errors.js';

function configureCors(app) {
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || config.corsOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('Not allowed by CORS'));
      },
    })
  );
}

function registerRoutes(app) {
  app.get('/api/health', (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }));
  app.get('/api/config', asyncHandler(getConfigHandler));

  app.use('/api/auth', authLimiter, authRouter);
  app.use('/api/availability', availabilityRouter);
  app.use('/api/bookings', bookingLimiter, bookingsRouter);
  app.use('/api/admin', adminRouter);
}

export function createApp() {
  const app = express();

  app.use(helmet());
  configureCors(app);
  app.use(express.json({ limit: '1mb' }));

  registerRoutes(app);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}