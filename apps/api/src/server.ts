import { once } from 'node:events';
import pg from 'pg';
import { createApp } from './app.ts';
import { serverConfig } from './config/registration.ts';
import { assertDatabaseReady } from './infrastructure/database/readiness.ts';
import { mailpitSender } from './infrastructure/mail/mailpit.ts';
import { createDispatchProof } from './modules/iam/registration/dispatch-proof.ts';
import {
  deliverRegistrationMail, startRegistrationPoller,
} from './modules/notifications/email-verification/registration-mail-worker.ts';

async function start() {
  const { connectionString, port, registration, smtpPort } = serverConfig(process.env);
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 3000 });
  try {
    await assertDatabaseReady(pool, !!registration);
    const lockProof = registration && createDispatchProof(registration.derivation);
    const send = smtpPort && mailpitSender(smtpPort);
    const app = createApp(registration ? { pool, config: registration } : undefined);
    const server = app.listen(port, '127.0.0.1');
    await once(server, 'listening');
    console.log(`TrustSign foundation listening on http://127.0.0.1:${port}`);
    console.log(registration
      ? 'Registration enabled'
      : 'Registration disabled. Run npm.cmd run setup:registration from the repo root and restart the API.');

    const stopMail = lockProof && send ? startRegistrationPoller(
      () => deliverRegistrationMail(pool, lockProof, send),
      () => console.error('Registration mail worker unavailable'),
    ) : undefined;

    let stopping = false;
    async function shutdown() {
      if (stopping) return;
      stopping = true;
      // If a provider hangs, leave its committed fence for reconciliation on restart.
      const deadline = setTimeout(() => {
        console.error('Shutdown drain timed out');
        process.exit(1);
      }, 35_000);
      deadline.unref();
      const drained = stopMail?.();
      const closed = new Promise<void>(resolve => server.close(() => resolve()));
      await Promise.all([drained, closed]);
      await pool.end();
      clearTimeout(deadline);
    }
    for (const signal of ['SIGINT', 'SIGTERM'] as const) {
      process.once(signal, () => {
        void shutdown().catch(() => { process.exitCode = 1; });
      });
    }
  } catch (error) {
    await pool.end();
    throw error;
  }
}

await start().catch(() => {
  console.error('Foundation startup failed. Check loopback configuration and migration.');
  process.exitCode = 1;
});
