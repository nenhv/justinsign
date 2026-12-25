import type { Request, RequestHandler, Response } from 'express';
import { OriginDenied, Unauthenticated } from '../auth-http.ts';
import { InvalidAuthInput, readBinding } from '../auth-input.ts';
import { parseConfirmation, parseEnrollment, parseLogin } from './authentication.schema.ts';
import type { EnrollmentService, LoginPassword } from './authentication.service.ts';

const scope = { path: '/', secure: true, sameSite: 'strict' as const };
const privateScope = { ...scope, httpOnly: true };

function authCookies(res: Response, result: { token: string; csrf: string; expiresAt: Date }) {
  const expires = result.expiresAt;
  return res.clearCookie('__Host-ts-preauth', privateScope)
    .cookie('__Host-ts-session', result.token, { ...privateScope, expires })
    .cookie('__Host-ts-csrf', result.csrf, { ...scope, expires });
}

function mutationContext(req: Request, res: Response) {
  const cookies = req.get('cookie');
  let token;
  let csrf;
  try { token = readBinding(cookies, '__Host-ts-session'); } catch { throw new Unauthenticated(); }
  if (!token) throw new Unauthenticated();
  try { csrf = readBinding(cookies, '__Host-ts-csrf'); } catch { throw new OriginDenied(); }
  const header = req.get('x-csrf-token');
  if (!csrf || !header || req.headersDistinct['x-csrf-token']?.length !== 1) throw new OriginDenied();
  return { token, csrf, header, ip: req.socket.remoteAddress ?? 'unknown', correlationId: res.locals.correlationId };
}

export function enrollmentController(service: EnrollmentService) {
  const beginMfaEnrollment: RequestHandler = async (req, res) => {
    const password = parseEnrollment(req.body);
    const result = await service.beginMfaEnrollment(mutationContext(req, res), password);
    res.status(201).json(result);
  };
  const confirmMfaEnrollment: RequestHandler = async (req, res) => {
    const { code, factorId } = parseConfirmation(req.body, req.params.factorId);
    const result = await service.confirmMfaEnrollment(mutationContext(req, res), factorId, code);
    authCookies(res, result).json({ sessionId: result.sessionId, authenticationLevel: 'MFA',
      user: result.user, expiresAt: result.expiresAt });
  };
  return { beginMfaEnrollment, confirmMfaEnrollment };
}

export function authenticationController(login: LoginPassword, origin: string) {
  const preflight: RequestHandler = (req, _res, next) => {
    if (req.get('origin') !== origin || req.headersDistinct.origin?.length !== 1) throw new OriginDenied();
    if (!req.is('application/json') || req.headersDistinct['content-type']?.length !== 1 ||
        /\?.+/.test(req.originalUrl)) throw new InvalidAuthInput();
    next();
  };

  const loginPassword: RequestHandler = async (req, res) => {
    const input = parseLogin(req.body, req.get('cookie'));
    const result = await login(input, req.socket.remoteAddress ?? 'unknown', res.locals.correlationId);
    if (!result) throw new Unauthenticated();
    const { expiresAt } = result;
    if (result.kind === 'challenge') {
      res.clearCookie('__Host-ts-session', privateScope)
        .clearCookie('__Host-ts-csrf', scope)
        .cookie('__Host-ts-preauth', result.nonce, { ...privateScope, expires: expiresAt })
        .json({ status: 'CHALLENGE', challengeId: result.challengeId, expiresAt });
      return;
    }
    authCookies(res, result).json({ sessionId: result.sessionId, authenticationLevel: 'PASSWORD', expiresAt, user: result.user });
  };

  return { preflight, loginPassword };
}
