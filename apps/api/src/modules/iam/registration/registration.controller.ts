import { randomUUID } from 'node:crypto';
import type { ErrorRequestHandler, Request, RequestHandler, Response } from 'express';
import { proofTtlSeconds } from './email-proof.ts';
import {
  InvalidRegistrationInput, parseRegistration, parseResend, parseVerification, validateTarget,
} from './registration.schema.ts';
import { BoundProofExpired, RegistrationRateLimited, type RegistrationService } from './registration.service.ts';

const cookie = '__Host-ts-register';
const scope = { secure: true, httpOnly: true, sameSite: 'strict' as const, path: '/' };
const statuses = {
  403: ['FORBIDDEN', 'Request denied'],
  409: ['CONFLICT', 'Request conflict'],
  410: ['EXPIRED', 'Verification expired'],
  422: ['VALIDATION_ERROR', 'Invalid registration request or proof'],
  429: ['RATE_LIMITED', 'Try again later'],
  503: ['SERVICE_UNAVAILABLE', 'Service unavailable'],
} as const;

class OriginDenied extends Error {}

function context(req: Request, res: Response) {
  return { ip: req.socket.remoteAddress ?? 'unknown', correlationId: res.locals.correlationId as string };
}

export function registrationController(service: RegistrationService, origin: string) {
  const preflight: RequestHandler = (req, res, next) => {
    res.locals.correlationId = randomUUID();
    res.set('Cache-Control', 'no-store');
    if (req.get('origin') !== origin) return next(new OriginDenied());
    if (!req.is('application/json')) return next(new InvalidRegistrationInput());
    validateTarget(req.originalUrl);
    next();
  };

  const registerAccount: RequestHandler = async (req, res) => {
    const nonce = await service.registerAccount(parseRegistration(req.body), context(req, res));
    res.cookie(cookie, nonce, { ...scope, maxAge: proofTtlSeconds * 1000 })
      .status(202).json({ status: 'ACCEPTED', next: 'VERIFY_EMAIL' });
  };

  const resendEmailVerification: RequestHandler = async (req, res) => {
    const nonce = await service.resendEmailVerification(parseResend(req.body), context(req, res));
    res.cookie(cookie, nonce, { ...scope, maxAge: proofTtlSeconds * 1000 })
      .status(202).json({ status: 'ACCEPTED' });
  };

  const verifyEmailProof: RequestHandler = async (req, res) => {
    const input = parseVerification(req.body, req.get('cookie'));
    if (!await service.verifyEmailProof(input, context(req, res))) throw new InvalidRegistrationInput();
    res.clearCookie(cookie, scope).status(200).json({ status: 'VERIFIED', next: 'LOGIN' });
  };

  return { preflight, registerAccount, resendEmailVerification, verifyEmailProof };
}

function problemStatus(error: unknown): keyof typeof statuses {
  if (error instanceof OriginDenied) return 403;
  if (error instanceof BoundProofExpired) return 410;
  if (error instanceof RegistrationRateLimited) return 429;
  if (error instanceof InvalidRegistrationInput) return 422;
  const parserErrors = ['entity.parse.failed', 'entity.too.large', 'encoding.unsupported',
    'charset.unsupported', 'request.size.invalid'];
  if (error && typeof error === 'object' && 'type' in error && typeof error.type === 'string' &&
      parserErrors.includes(error.type)) return 422;
  return 503;
}

export const registrationErrors: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = problemStatus(error);
  const [code, title] = statuses[status];
  res.status(status).type('application/problem+json').json({
    type: 'about:blank', title, status, code, correlationId: res.locals.correlationId ?? randomUUID(),
  });
};
