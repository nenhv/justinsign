import express from 'express';
import type { Pool } from 'pg';
import type { TotpStore } from './infrastructure/secrets/totp.ts';
import type { RegistrationConfig } from './config/registration.ts';
import { authenticationRouter } from './modules/iam/authentication/authentication.routes.ts';
import { createAuthenticationService, createEnrollmentService } from './modules/iam/authentication/authentication.service.ts';
import { sessionsRouter } from './modules/iam/sessions/sessions.routes.ts';
import { registrationRouter } from './modules/iam/registration/registration.routes.ts';
import { createRegistrationService } from './modules/iam/registration/registration.service.ts';

interface AppOptions {
  pool: Pool;
  config: RegistrationConfig;
  clock?: () => number;
  loginProof?: { csrfKey: Buffer; store?: TotpStore };
}

export function createApp(registration?: AppOptions) {
  const app = express();
  app.disable('x-powered-by');
  app.set('case sensitive routing', true);
  if (registration) {
    const { pool, config, clock } = registration;
    const service = createRegistrationService(pool, { derivation: config.derivation, verifier: config.verifier }, clock);
    app.use('/api/v1', registrationRouter(service, config.origin));
    // Only the synthetic P01c harness opts in until TOTP verification is available.
    if (registration.loginProof) {
      const { csrfKey, store } = registration.loginProof;
      if (csrfKey.equals(config.derivation) || csrfKey.equals(config.verifier)) throw new Error('Separate CSRF key required');
      const login = createAuthenticationService(pool, csrfKey, clock);
      const enrollment = store && createEnrollmentService(pool, csrfKey, store, clock);
      app.use('/api/v1', authenticationRouter(login, config.origin, enrollment));
      app.use('/api/v1', sessionsRouter(pool));
    }
  }
  app.use((_request, response) => {
    response.set('Cache-Control', 'no-store').status(404).end();
  });
  return app;
}
