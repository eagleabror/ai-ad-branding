import path from 'node:path';
import express, { type RequestHandler } from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import type { Config } from './config.ts';
import { errorHandler, HttpError } from './lib/errors.ts';
import { createSessions } from './lib/session.ts';
import { adminRoutes } from './routes/admin.ts';
import { authRoutes } from './routes/auth.ts';
import { leadRoutes } from './routes/leads.ts';

/** CSRF himoyasi: o'zgartiruvchi so'rov faqat o'z saytimizdan kelishi mumkin. */
function sameOrigin(origins: string[]): RequestHandler {
  return (req, _res, next) => {
    const { origin } = req.headers;
    const safe = req.method === 'GET' || req.method === 'HEAD';
    if (!safe && origin && !origins.includes(origin)) {
      throw new HttpError(403, 'bad_origin', 'Soʻrov manbasi ruxsat etilmagan.');
    }
    next();
  };
}

export function createApp(config: Config) {
  const app = express();
  const sessions = createSessions(config);
  app.set('trust proxy', config.TRUST_PROXY);
  app.use(helmet());

  const api = express.Router();
  api.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  api.get('/health', (_req, res) => {
    const ok = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
    res.status(ok ? 200 : 503).json({ ok });
  });
  api.use(sameOrigin(config.WEB_ORIGINS), express.json({ limit: '32kb' }));
  api.use('/auth', authRoutes(sessions));
  api.use('/leads', leadRoutes());
  api.use('/admin', adminRoutes(sessions));
  api.use(() => {
    throw new HttpError(404, 'not_found', 'Topilmadi.');
  });
  app.use('/api', api);

  if (config.WEB_DIST) {
    const dist = path.resolve(config.WEB_DIST);
    app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(dist));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
