import type { RequestHandler } from 'express';

export const sessionsController: RequestHandler = (_req, res) => {
  const { user, currentSession, mfaEnrolled, items, nextCursor } = res.locals.snapshot;
  res.status(200).json({ user, currentSession, mfaEnrolled, items, nextCursor });
};
