import { randomUUID } from 'node:crypto';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { EnrollmentDenied } from './authentication/authentication.service.ts';
import { AdmissionDenied } from './admission.ts';
import { InvalidAuthInput } from './auth-input.ts';

export class Unauthenticated extends Error {}
export class OriginDenied extends Error {}

export const authContext: RequestHandler = (_req, res, next) => {
  res.locals.correlationId = randomUUID();
  res.set('Cache-Control', 'no-store');
  next();
};

const problems = {
  401: ['UNAUTHENTICATED', 'Authentication required'],
  403: ['FORBIDDEN', 'Request denied'],
  409: ['CONFLICT', 'Request conflict'],
  410: ['EXPIRED', 'Enrollment expired'],
  422: ['VALIDATION_ERROR', 'Invalid request'],
  429: ['RATE_LIMITED', 'Try again later'],
  503: ['SERVICE_UNAVAILABLE', 'Service unavailable'],
} as const;

function problemStatus(error: unknown): keyof typeof problems {
  if (error instanceof EnrollmentDenied) {
    const status = { unauthenticated: 401, forbidden: 403, expired: 410, limited: 429, conflict: 409 } as const;
    return status[error.reason];
  }
  if (error instanceof URIError) return 422;
  if (error instanceof Unauthenticated) return 401;
  if (error instanceof OriginDenied) return 403;
  if (error instanceof InvalidAuthInput) return 422;
  if (error instanceof AdmissionDenied) return 429;
  if (error && typeof error === 'object' && 'type' in error &&
      ['entity.parse.failed', 'entity.verify.failed', 'entity.too.large', 'encoding.unsupported', 'charset.unsupported',
        'request.size.invalid'].includes(String(error.type))) return 422;
  return 503;
}

export const authErrors: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = problemStatus(error);
  const [code, title] = problems[status];
  res.status(status).type('application/problem+json').json({
    type: 'about:blank', title, status, code, correlationId: res.locals.correlationId ?? randomUUID(),
  });
};
