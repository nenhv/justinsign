import express from 'express';
import { registrationController, registrationErrors } from './registration.controller.ts';
import type { RegistrationService } from './registration.service.ts';

export function registrationRouter(service: RegistrationService, origin: string) {
  const router = express.Router({ caseSensitive: true, strict: true });
  const controller = registrationController(service, origin);
  const parse = express.json({ limit: '8kb', strict: true, inflate: false });
  router.post('/auth/register', controller.preflight, parse, controller.registerAccount);
  router.post('/auth/verification/resend', controller.preflight, parse, controller.resendEmailVerification);
  router.post('/auth/verification/complete', controller.preflight, parse, controller.verifyEmailProof);
  router.use(registrationErrors);
  return router;
}
