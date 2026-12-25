import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { generateSync, verifySync } from 'otplib';
import { secretFixture } from './totp-fixture.mjs';

test('T04 RFC 6238 Appendix B SHA-1, 8 digits and matched step', () => {
  const secret = Buffer.from('12345678901234567890', 'ascii');
  for (const [epoch, expected] of [[59,'94287082'], [1111111109,'07081804'], [1111111111,'14050471'],
    [1234567890,'89005924'], [2000000000,'69279037'], [20000000000,'65353130']]) {
    const options = { secret, epoch, digits: 8, period: 30, algorithm: 'sha1' };
    assert.ok(generateSync(options) === expected);
    const result = verifySync({ ...options, token: expected });
    assert.ok(result.valid && result.timeStep === Math.floor(epoch / 30));
  }
});

test('T04 fixture ACL, restart, tolerance, replay, authenticated ciphertext and binding', async t => {
  const config = await secretFixture(t);
  const { createTotpStore } = await import('../src/infrastructure/secrets/totp.ts');
  const store = await createTotpStore(config);
  const subject = { userId: randomUUID(), factorId: randomUUID() };
  const staged = await store.stage(subject);
  store.finish(subject);
  const secret = new URL(staged.provisioningUri).searchParams.get('secret');
  assert.equal(secret.length, 32);
  const path = join(config.root, staged.ref);
  const bytes = await readFile(path);
  assert.ok(!bytes.includes(secret));
  const reopened = await createTotpStore(config);
  const verify = await reopened.load(subject, staged.ref);
  const code = generateSync({ secret, epoch: 1200 });
  assert.equal(verify(code, 1170), 40);
  assert.equal(verify(code, 1230), 40);
  assert.equal(verify(code, 1260), undefined);
  assert.equal(verify(code, 1200, 40), undefined);
  const wrong = await createTotpStore({ ...config, key: randomBytes(32) });
  await assert.rejects(wrong.load(subject, staged.ref));
  const other = { ...subject, factorId: randomUUID() };
  const second = await store.stage(other);
  await assert.rejects(store.load(other, staged.ref));
  await writeFile(join(config.root, second.ref), bytes);
  await assert.rejects(store.load(other, second.ref));
  bytes[13] ^= 1;
  await writeFile(path, bytes);
  await assert.rejects(store.load(subject, staged.ref));
  await store.remove(subject, staged.ref);
  await assert.rejects(store.load(subject, staged.ref));
});
