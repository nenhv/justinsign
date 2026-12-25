import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.ts';
import { registrationConfig, serverConfig } from '../src/config/registration.ts';
import { assertDatabaseReady } from '../src/infrastructure/database/readiness.ts';
import { registrationTransaction } from '../src/infrastructure/database/registration-transaction.ts';
import { createRegistrationHasher } from '../src/modules/iam/registration/registration.service.ts';
import { parseRegistration, parseVerification } from '../src/modules/iam/registration/registration.schema.ts';
import { startRegistrationPoller } from '../src/modules/notifications/email-verification/registration-mail-worker.ts';

const env = {
  P01A_DATABASE_URL: 'postgresql://127.0.0.1:55432/trustsign_p01a',
  REGISTRATION_ORIGIN: 'https://localhost:53001',
  REGISTRATION_OTP_DERIVATION_KEY: 'ab'.repeat(32),
  REGISTRATION_OTP_VERIFIER_KEY: 'cd'.repeat(32),
};

test('startup only enables registration with a complete, distinct loopback configuration', async () => {
  assert.equal(registrationConfig({}), undefined);
  assert.equal(serverConfig(env).smtpPort, 11025);
  for (const change of [
    { REGISTRATION_OTP_VERIFIER_KEY: undefined },
    { REGISTRATION_OTP_VERIFIER_KEY: env.REGISTRATION_OTP_DERIVATION_KEY.toUpperCase() },
    { REGISTRATION_ORIGIN: 'http://localhost:53001' },
    { REGISTRATION_SMTP_PORT: '65536' },
    { P01A_DATABASE_URL: 'postgresql://example.test/trustsign_p01a' },
  ]) assert.throws(() => serverConfig({ ...env, ...change }));

  const server = createApp().listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/auth/register`, { method: 'POST' });
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('set-cookie'), null);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('readiness refuses missing foundation or grant results before enabling the feature', async () => {
  const db = { query: async () => ({ rowCount: 0 }) };
  await assert.rejects(assertDatabaseReady(db, false), /S01 migration required/);
  const onlyFoundation = { query: async sql => ({ rowCount: sql.includes('001_s01') ? 1 : 0 }) };
  await assertDatabaseReady(onlyFoundation, false);
  await assert.rejects(assertDatabaseReady(onlyFoundation, true), /Registration grants required/);
});

test('wire input keeps leading zeros, exact fields, Unicode length and only one binding', () => {
  const input = { email: 'A@EXAMPLE.test', displayName: ' Test ' };
  assert.deepEqual(parseRegistration(input), { email: 'A@example.test', displayName: 'Test' });
  assert.throws(() => parseRegistration({ ...input, password: 'extra' }));
  assert.throws(() => parseRegistration([input]));
  const cookie = '__Host-ts-register=' + 'a'.repeat(43);
  for (const length of [15, 128]) {
    const body = { ...input, password: '🙂'.repeat(length), code: '01234567' };
    const result = parseVerification(body, cookie);
    assert.equal(result.code, '01234567');
    assert.equal(result.nonce, 'a'.repeat(43));
    assert.equal(parseVerification(body, cookie + '; ' + cookie).nonce, undefined);
    assert.throws(() => parseVerification({ ...body, password: 'x'.repeat(129) }, cookie));
  }
});

test('registration Argon2 admission rejects saturation and releases capacity', async () => {
  const hash = createRegistrationHasher();
  const active = [hash('synthetic-password-A'), hash('synthetic-password-B')];
  await assert.rejects(hash('synthetic-password-C'), /capacity/);
  await Promise.all(active);
  assert.match(await hash('synthetic-password-D'), /^\$argon2id\$/);
});

test('transaction releases broken client and never retries uncertain commit', async () => {
  for (const failure of ['ROLLBACK', 'COMMIT']) {
    const releases = [];
    const client = {
      async query(sql) {
        if (sql === failure) throw Object.assign(new Error(failure), { code: '40001' });
      },
      release(broken) { releases.push(broken); },
    };
    let runs = 0;
    await assert.rejects(registrationTransaction({ connect: async () => client }, 'trustsign_app', async () => {
      runs++;
      if (failure === 'ROLLBACK') throw new Error('owner error');
    }), failure === 'ROLLBACK' ? /owner error/ : /COMMIT/);
    assert.equal(runs, 1);
    assert.deepEqual(releases, [failure === 'ROLLBACK']);
  }
});

test('poller drains a pending dispatch and stops claiming on shutdown', async t => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const pending = Promise.withResolvers();
  let calls = 0;
  const stop = startRegistrationPoller(() => { calls++; return pending.promise; }, assert.fail);
  t.mock.timers.tick(3000);
  assert.equal(calls, 1);
  let drained = false;
  const finished = stop().then(() => { drained = true; });
  await Promise.resolve();
  assert.equal(drained, false);
  pending.resolve(true);
  await finished;
  t.mock.timers.tick(3000);
  assert.equal(calls, 1);
});
