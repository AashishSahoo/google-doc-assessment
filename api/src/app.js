import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { requireAuth } from './middleware/requireAuth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { documentRoutes } from './modules/documents/document.routes.js';
import { importRoutes } from './modules/imports/import.routes.js';

const webBuild = path.join(import.meta.dirname, '../../app/dist');

export function createApp({ jwtSecret, storage, collab }) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', authRoutes({ jwtSecret })); // public
  app.use('/api', requireAuth(jwtSecret));
  app.use('/api/docs', documentRoutes({ storage, collab }));
  app.use('/api/import', importRoutes({ storage }));
  app.use('/api', notFound);

  if (existsSync(webBuild)) app.use(express.static(webBuild));
  app.use(errorHandler);
  return app;
}
