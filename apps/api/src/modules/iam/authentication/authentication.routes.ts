import express from 'express';
import { authContext, authErrors } from '../auth-http.ts';
import { authenticationController, enrollmentController } from './authentication.controller.ts';
import { checkFields } from './authentication.schema.ts';
import type { EnrollmentService, LoginPassword } from './authentication.service.ts';

export function authenticationRouter(login: LoginPassword, origin: string, enrollment?: EnrollmentService) {
  const router = express.Router({ strict: true, caseSensitive: true });
  const controller = authenticationController(login, origin);
  const parse = (count: number) => express.json({
    limit: '8kb', strict: true, inflate: false,
    verify(_req, _res, bytes) {
      checkFields(bytes, count);
    },
  });
  router.options('/auth/login', authContext, (_req, res) => { res.status(404).end(); });
  router.post('/auth/login', authContext, controller.preflight, parse(2), controller.loginPassword);
  if (enrollment) {
    const { beginMfaEnrollment, confirmMfaEnrollment } = enrollmentController(enrollment);
    const begin = '/auth/mfa/enrollment';
    const confirm = begin + '/:factorId/confirm';
    router.options([begin, confirm], authContext, (_req, res) => { res.status(404).end(); });
    router.post(begin, authContext, controller.preflight, parse(1), beginMfaEnrollment);
    router.post(confirm, authContext, controller.preflight, parse(1), confirmMfaEnrollment);
  }
  router.use(authErrors);
  return router;
}
