import express from 'express';
import type { Pool } from 'pg';
import { authContext, authErrors } from '../auth-http.ts';
import { sessionsController } from './sessions.controller.ts';
import { liveSnapshot } from './sessions.middleware.ts';

export function sessionsRouter(pool: Pool) {
  const router = express.Router({ strict: true, caseSensitive: true });
  router.options('/auth/sessions', authContext, (_req, res) => { res.status(404).end(); });
  router.get('/auth/sessions', authContext, liveSnapshot(pool), sessionsController);
  router.use(authErrors);
  return router;
}
