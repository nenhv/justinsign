import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import { admission, AdmissionDenied } from '../src/modules/iam/admission.ts';
import { parseConfirmation, parseLogin } from '../src/modules/iam/authentication/authentication.schema.ts';
import { parsePage } from '../src/modules/iam/sessions/sessions.schema.ts';
import { createRegistrationHasher, verifyPassword } from '../src/modules/iam/password.ts';

test('TC02/03 strict login fields and ambiguous preauth', () => {
  const input = { email: ' Case@EXAMPLE.test ', password: '😀'.repeat(15) };
  assert.equal(parseLogin(input).email, 'Case@example.test');
  for (const invalid of [null, [], {}, { ...input, role: 'ADMIN' }, { ...input, password: '😀'.repeat(14) },
    { ...input, password: 'x'.repeat(129) }, { ...input, email: 'abc@.test' }]) {
    assert.throws(() => parseLogin(invalid));
  }
  const binding = '__Host-ts-preauth=' + randomBytes(32).toString('base64url');
  assert.throws(() => parseLogin(input, binding + '; ' + binding));
  assert.throws(() => parseLogin(input, '__Host-ts-preauth=bad'));
});

test('TC06 factor path must be a single UUID', () => {
  assert.throws(() => parseConfirmation({ code: '123456' }, ['00000000-0000-0000-0000-000000000001']));
});

test('TC02 local IP and identity budgets and KDF concurrency shared with registration', async () => {
  let now = 0;
  const admit = admission(randomBytes(32), () => now);
  for (let i = 0; i < 30; i++) admit(String(i % 3), 'local', 'login');
  assert.throws(() => admit('other', 'local', 'login'), AdmissionDenied);
  assert.throws(() => admit('0', 'other', 'login'), AdmissionDenied);
  now = 900000;
  admit('0', 'local', 'login');
  const hash = createRegistrationHasher();
  const password = randomBytes(24).toString('hex');
  const work = [hash(password), verifyPassword(undefined, password)];
  await assert.rejects(verifyPassword(undefined, password), /capacity/);
  const [verifier, dummyResult] = await Promise.all(work);
  assert.equal(dummyResult, false);
  assert.equal(await verifyPassword(verifier, password), true);
});

test('TC12 cursor retains microseconds, rejects bad dates and duplicate query fields', () => {
  const id = '00000000-0000-0000-0000-000000000001';
  const created = '2026-12-25T15:00:00.123456Z';
  const encode = date => Buffer.from(date + '~' + id).toString('base64url');
  const cursor = encode(created);
  assert.deepEqual(parsePage('/?cursor=' + cursor), { limit: 20, created, id });
  for (const query of ['cursor=' + encode(created.replace('-12-', '-02-').replace('-25T','-31T')),
    'cursor=' + 'x'.repeat(257), 'cursor=' + cursor + '&cursor=' + cursor, 'limit=1.0','limit=','limit=01']) {
    assert.throws(() => parsePage('/?' + query));
  }
});
