import type { RequestHandler } from 'express';
import type { Pool } from 'pg';
import { Unauthenticated } from '../auth-http.ts';
import { InvalidAuthInput } from '../auth-input.ts';
import { parsePage, sessionCookie } from './sessions.schema.ts';
import { getAccountSessions } from './sessions.service.ts';

export function liveSnapshot(pool: Pool): RequestHandler {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next('router');
    if (req.headers['transfer-encoding'] || Number(req.headers['content-length'] ?? 0) !== 0) {
      throw new InvalidAuthInput();
    }
    const page = parsePage(req.originalUrl);
    const token = sessionCookie(req.get('cookie'));
    if (!token) throw new Unauthenticated();
    // Guard and page share the same lock scope, including idle renewal.
    const snapshot = await getAccountSessions(pool, token, page);
    if (!snapshot) throw new Unauthenticated();
    res.locals.snapshot = snapshot;
    next();
  };
}
