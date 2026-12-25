import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import argon2 from 'argon2';
import pg from 'pg';
import test from 'node:test';
import { createApp } from '../src/app.ts';
import { assertDatabaseReady } from '../src/infrastructure/database/readiness.ts';
import { deliverRegistrationMail } from '../src/modules/notifications/email-verification/registration-mail-worker.ts';
import { mailpitSender } from '../src/infrastructure/mail/mailpit.ts';
import { connectFixture } from '../scripts/fixture.mjs';
import { completeRegistration, issueRegistration, rotateRegistrationProof } from '../src/modules/iam/registration/registration.service.ts';
import { registrationTransaction } from '../src/infrastructure/database/registration-transaction.ts';
import { codeVerifier, deriveCode } from '../src/modules/iam/registration/email-proof.ts';
import { createDispatchProof } from '../src/modules/iam/registration/dispatch-proof.ts';
import { normalizeEmail } from '../src/modules/iam/registration/registration.schema.ts';

test('canonical proof encoding and email normalization', () => {
  assert.equal(normalizeEmail(' Alice+1@EXAMPLE.test '), 'Alice+1@example.test');
  assert.notEqual(normalizeEmail('alice+1@example.test'), normalizeEmail('Alice+1@example.test'));
  const proof = { userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    challengeId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', email: 'Alice+1@example.test', authVersion: '1' };
  const code = deriveCode(Buffer.alloc(32, 72), proof);
  assert.equal(code, '66124135');
  assert.equal(codeVerifier(Buffer.alloc(32, 73), proof, code),
    '14f03776ab940db46e25acd1a4b2f2a7536ed2baf8f68d80da4590cb5245b4be');
});

test('Express, PostgreSQL, Mailpit and concurrent email proof completion', async () => {
  const db = await connectFixture();
  const pool = new pg.Pool({ connectionString: process.env.P01A_DATABASE_URL });
  const email = `p01b-${randomUUID()}@example.test`;
  const origin = 'https://localhost:53001';
  const key = Buffer.alloc(32, 72);
  let admissionTime = Date.now();
  const server = createApp({ pool, config: { origin, derivation: key, verifier: Buffer.alloc(32, 73) },
    clock: () => admissionTime })
    .listen(0, '127.0.0.1');
  const mailIds = [];
  try {
    await once(server, 'listening');
    await assertDatabaseReady(pool, true);
    const base = `http://127.0.0.1:${server.address().port}/api/v1`;
    function post(path, body, cookie, requestOrigin = origin) {
      const headers = { origin: requestOrigin, 'content-type': 'application/json' };
      if (cookie) headers.cookie = cookie;
      return fetch(base + path, { method: 'POST', headers, body: JSON.stringify(body) });
    }
    assert.equal((await post('/auth/register', { email, displayName: 'Synthetic', password: 'extra' })).status, 422);
    for (const invalid of ['a\r\n@example.test', 'x'.repeat(65) + '@example.test',
      'x@' + Array(5).fill('a'.repeat(55)).join('.')]) {
      assert.equal((await post('/auth/register', { email: invalid, displayName: 'Synthetic' })).status, 422);
    }
    assert.equal((await post('/auth/register', { email, displayName: ' ' })).status, 422);
    assert.equal((await fetch(base + '/auth/register', {
      method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{"email":',
    })).status, 422);
    assert.equal((await fetch(base + '/auth/register', {
      method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify('a'.repeat(9000)),
    })).status, 422);
    assert.equal((await post('/auth/register', { email, displayName: 'Synthetic' }, undefined, 'https://other.test')).status, 403);
    async function rejectQuery(path, body, cookie) {
      for (const suffix of ['?extra=1', '?a=1&a=2']) {
        const response = await post(path + suffix, body, cookie);
        assert.equal(response.status, 422);
        assert.equal(response.headers.get('set-cookie'), null);
        assert.equal(response.headers.get('cache-control'), 'no-store');
        assert.match(response.headers.get('content-type'), /^application\/problem\+json/);
        const problem = await response.json();
        assert.equal(problem.code, 'VALIDATION_ERROR');
        assert.match(problem.correlationId, /^[a-f0-9-]{36}$/);
      }
    }
    for (const method of ['GET', 'HEAD', 'PUT', 'DELETE']) {
      const response = await fetch(base + '/auth/register', { method });
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('set-cookie'), null);
    }
    await rejectQuery('/auth/register', { email, displayName: 'Pending' });
    assert.equal((await db.query('SELECT 1 FROM iam.users WHERE email_normalized=$1', [email])).rowCount, 0);
    const register = await post('/auth/register', { email, displayName: 'Pending' });
    assert.equal(register.status, 202);
    assert.deepEqual(await register.json(), { status: 'ACCEPTED', next: 'VERIFY_EMAIL' });
    const header = register.headers.get('set-cookie');
    assert.match(header, /HttpOnly/);
    assert.match(header, /Secure/);
    assert.match(header, /SameSite=Strict/);
    assert.match(header, /Path=\//);
    assert.doesNotMatch(header, /Domain=/i);
    const attackerCookie = header.split(';')[0];
    let cookie = attackerCookie;
    const duplicate = await post('/auth/register', { email, displayName: 'Other' });
    assert.equal(duplicate.status, 202);
    assert.notEqual(duplicate.headers.get('set-cookie').split(';')[0], cookie);
    admissionTime += 59_000;
    assert.equal((await post('/auth/verification/resend', { email })).status, 429);

    const { rows: [pending] } = await db.query('SELECT id,status FROM iam.users WHERE email_normalized=$1', [email]);
    assert.equal(pending.status, 'PENDING_EMAIL');
    assert.equal((await db.query('SELECT 1 FROM iam.password_credentials WHERE user_id=$1', [pending.id])).rowCount, 0);
    const lockProof = createDispatchProof(key);
    const smtp = mailpitSender(Number(process.env.REGISTRATION_SMTP_PORT ?? 11025));
    await Promise.all([deliverRegistrationMail(pool, lockProof, smtp), deliverRegistrationMail(pool, lockProof, smtp)]);
    const delivery = await db.query(`SELECT i.state,a.attempt_state FROM ops.delivery_intents i
      JOIN ops.delivery_attempts a ON a.intent_id=i.id WHERE i.account_user_id=$1`, [pending.id]);
    assert.deepEqual(delivery.rows, [{ state: 'ACCEPTED', attempt_state: 'ACCEPTED' }]);
    const mailBase = 'http://127.0.0.1:18025';
    async function receivedCode(expectedCount) {
      const list = await (await fetch(mailBase + '/api/v1/search?query=' + encodeURIComponent('to:' + email))).json();
      assert.equal(list.messages.length, expectedCount);
      const fresh = list.messages.find(message => !mailIds.includes(message.ID));
      assert.ok(fresh);
      mailIds.push(fresh.ID);
      const message = await (await fetch(mailBase + '/api/v1/message/' + fresh.ID)).json();
      return /code is ([0-9]{8})\./.exec(message.Text)?.[1];
    }
    const staleCode = await receivedCode(1);
    const wrongOriginal = staleCode === '00000000' ? '11111111' : '00000000';
    for (let count = 0; count < 5; count++) {
      assert.equal((await post('/auth/verification/complete', {
        email, code: wrongOriginal, displayName: 'Synthetic', password: 'synthetic-password-for-p01b',
      }, attackerCookie)).status, 422);
    }
    const exhausted = await db.query('SELECT state,attempt_count FROM iam.auth_challenges WHERE user_id=$1', [pending.id]);
    assert.deepEqual(exhausted.rows, [{ state: 'REVOKED', attempt_count: 5 }]);
    admissionTime += 1000;
    await rejectQuery('/auth/verification/resend', { email });
    assert.equal((await db.query('SELECT 1 FROM iam.auth_challenges WHERE user_id=$1', [pending.id])).rowCount, 1);
    const unknownResend = await post('/auth/verification/resend', { email: `absent-${email}` });
    const resend = await post('/auth/verification/resend', { email });
    assert.equal(resend.status, 202);
    assert.deepEqual(await resend.json(), { status: 'ACCEPTED' });
    assert.equal(unknownResend.status, 202);
    assert.deepEqual(await unknownResend.json(), { status: 'ACCEPTED' });
    assert.equal(unknownResend.headers.get('set-cookie').length, resend.headers.get('set-cookie').length);
    cookie = resend.headers.get('set-cookie').split(';')[0];
    assert.notEqual(cookie, attackerCookie);
    await deliverRegistrationMail(pool, lockProof, smtp);
    const code = await receivedCode(2);
    assert.ok(code, 'mail contains an eight-digit code');
    const proof = { email, code, displayName: 'Verified', password: 'synthetic-password-for-p01b' };
    await rejectQuery('/auth/verification/complete', proof, cookie);
    assert.equal((await post('/auth/verification/complete', proof, cookie + '; ' + cookie)).status, 422);
    const untouched = await db.query(`SELECT c.attempt_count, i.state AS delivery,
      (SELECT count(*)::int FROM iam.password_credentials WHERE user_id=c.user_id) AS credentials
      FROM iam.auth_challenges c JOIN ops.delivery_intents i ON i.auth_challenge_id=c.id
      WHERE c.user_id=$1 AND c.state='ISSUED'`, [pending.id]);
    assert.deepEqual(untouched.rows, [{ attempt_count: 0, delivery: 'ACCEPTED', credentials: 0 }]);
    assert.equal((await post('/auth/verification/complete', { ...proof, code: staleCode }, attackerCookie)).status, 422);
    assert.equal((await post('/auth/verification/complete', { ...proof, code: Number(code) }, cookie)).status, 422);
    assert.equal((await post('/auth/verification/complete', { ...proof, password: 'x'.repeat(14) }, cookie)).status, 422);
    assert.equal((await post('/auth/verification/complete', proof, attackerCookie)).status, 422);
    assert.equal((await post('/auth/verification/complete', proof)).status, 422);
    await db.query('BEGIN');
    await db.query('SELECT id FROM iam.users WHERE id=$1 FOR UPDATE', [pending.id]);
    await db.query(`UPDATE iam.auth_challenges SET expires_at=clock_timestamp()+interval '120 milliseconds'
      WHERE user_id=$1 AND state='ISSUED'`, [pending.id]);
    const waiting = post('/auth/verification/complete', proof, cookie);
    await db.query('SELECT pg_sleep(0.2)');
    await db.query('COMMIT');
    assert.equal((await waiting).status, 410);
    assert.equal((await post('/auth/verification/complete', proof, attackerCookie)).status, 422);
    await db.query(`UPDATE iam.auth_challenges SET expires_at=clock_timestamp()+interval '10 minutes'
      WHERE user_id=$1 AND state='ISSUED'`, [pending.id]);
    const wrongCode = code === '00000000' ? '11111111' : '00000000';
    assert.equal((await post('/auth/verification/complete', { ...proof, code: wrongCode }, cookie)).status, 422);
    const failed = await db.query("SELECT attempt_count FROM iam.auth_challenges WHERE user_id=$1 AND state='ISSUED'", [pending.id]);
    assert.equal(failed.rows[0].attempt_count, 1);
    const conflictingWorkspace = randomUUID();
    await db.query(`INSERT INTO iam.workspaces (id,kind,personal_owner_user_id,display_name,state)
      VALUES ($1,'PERSONAL',$2,'Synthetic constraint conflict','ACTIVE')`, [conflictingWorkspace, pending.id]);
    assert.equal((await post('/auth/verification/complete', proof, cookie)).status, 503);
    const rollback = await db.query(`SELECT u.status AS account,c.state AS proof,
      EXISTS (SELECT 1 FROM iam.password_credentials p WHERE p.user_id=u.id) AS credential
      FROM iam.users u JOIN iam.auth_challenges c ON c.user_id=u.id WHERE u.id=$1 AND c.state='ISSUED'`, [pending.id]);
    assert.deepEqual(rollback.rows, [{ account: 'PENDING_EMAIL', proof: 'ISSUED', credential: false }]);
    await db.query('DELETE FROM iam.workspaces WHERE id=$1', [conflictingWorkspace]);
    const responses = await Promise.all([1, 2].map(() => post('/auth/verification/complete', proof, cookie)));
    assert.deepEqual(responses.map(response => response.status).sort(), [200, 422]);
    const success = responses.find(response => response.status === 200);
    assert.deepEqual(await success.json(), { status: 'VERIFIED', next: 'LOGIN' });
    assert.match(success.headers.get('set-cookie'), /^__Host-ts-register=;/);
    const { rows: [active] } = await db.query(`
      SELECT u.status,u.display_name,c.password_hash,w.kind,m.role
      FROM iam.users u JOIN iam.password_credentials c ON c.user_id=u.id
      JOIN iam.workspaces w ON w.personal_owner_user_id=u.id
      JOIN iam.memberships m ON m.workspace_id=w.id AND m.user_id=u.id
      WHERE u.id=$1`, [pending.id]);
    assert.deepEqual({ status: active.status, name: active.display_name, kind: active.kind, role: active.role },
      { status: 'ACTIVE', name: 'Verified', kind: 'PERSONAL', role: 'OWNER' });
    assert.ok(await argon2.verify(active.password_hash, proof.password));
    assert.equal((await db.query('SELECT 1 FROM iam.sessions WHERE user_id=$1', [pending.id])).rowCount, 0);
    // Missing and duplicate cookie requests also consumed public admission slots.
    const limited = await post('/auth/verification/complete', proof, cookie);
    assert.equal(limited.status, 429);
    assert.equal((await limited.json()).code, 'RATE_LIMITED');
    // Separately prove the consumed challenge still rejects replay after admission resets.
    admissionTime += 15 * 60_000;
    assert.equal((await post('/auth/verification/complete', proof, cookie)).status, 422);
  } finally {
    server.close();
    await once(server, 'close');
    await pool.end();
    try {
      await db.query('BEGIN');
      const { rows: [owner] } = await db.query('SELECT id FROM iam.users WHERE email_normalized=$1 FOR UPDATE', [email]);
      if (owner) {
        for (const [table, column] of [
          ['ops.delivery_attempts','account_user_id'], ['ops.delivery_intents','account_user_id'],
          ['ops.audit_events','account_user_id'], ['iam.auth_challenges','user_id'],
          ['iam.password_credentials','user_id'], ['iam.memberships','user_id'],
          ['iam.workspaces','personal_owner_user_id'], ['iam.users','id'],
        ]) await db.query(`DELETE FROM ${table} WHERE ${column}=$1`, [owner.id]);
      }
      await db.query('COMMIT');
    } finally {
      await db.end();
      for (const id of mailIds) await fetch('http://127.0.0.1:18025/api/v1/messages', {
        method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ IDs: [id] }),
      });
    }
  }
});

test('dispatch lease, bounded retry and wrong-purpose binding on real PostgreSQL', async () => {
  const db = await connectFixture();
  const pool = new pg.Pool({ connectionString: process.env.P01A_DATABASE_URL });
  const email = `dispatch-${randomUUID()}@example.test`;
  const keys = { derivation: Buffer.alloc(32, 82), verifier: Buffer.alloc(32, 83) };
  const lockProof = createDispatchProof(keys.derivation);
  let account;
  let calls = 0;
  try {
    await assert.rejects(registrationTransaction(pool, 'trustsign_app', tx =>
      issueRegistration(tx, { email, displayName: 'Synthetic' }, keys, null)), { code: '23502' });
    assert.equal((await db.query('SELECT 1 FROM iam.users WHERE email_normalized=$1',[email])).rowCount,0);
    await registrationTransaction(pool, 'trustsign_app', tx =>
      issueRegistration(tx, { email, displayName: 'Synthetic' }, keys, randomUUID()));
    const { rows: [intent] } = await db.query(`SELECT i.id,i.account_user_id,i.auth_challenge_id
      FROM ops.delivery_intents i JOIN iam.users u ON u.id=i.account_user_id WHERE email_normalized=$1`, [email]);
    account = intent.account_user_id;
    async function attempt(outcome) {
      await db.query("UPDATE ops.delivery_intents SET next_attempt_at=now() WHERE id=$1 AND state='QUEUED'", [intent.id]);
      return deliverRegistrationMail(pool, lockProof, async (target, code) => {
        assert.equal(target, email);
        assert.match(code, /^[0-9]{8}$/);
        calls++;
        return outcome;
      });
    }
    await attempt('NO_SEND');
    const { rows: [retry] } = await db.query(`SELECT state,attempt_count,next_attempt_at>now() AS delayed
      FROM ops.delivery_intents WHERE id=$1`, [intent.id]);
    assert.deepEqual(retry, { state: 'QUEUED', attempt_count: 1, delayed: true });
    await attempt('UNKNOWN');
    await attempt('ACCEPTED');
    assert.equal(calls, 2);
    const { rows: [closed] } = await db.query('SELECT state,attempt_count FROM ops.delivery_intents WHERE id=$1', [intent.id]);
    assert.deepEqual(closed, { state: 'UNKNOWN', attempt_count: 2 });

    // Simulate a separate corrupted queued fixture without changing the fenced UNKNOWN intent.
    const badChallenge = randomUUID();
    const badIntent = randomUUID();
    await db.query(`INSERT INTO iam.auth_challenges (id,user_id,purpose,state,expires_at,attempt_limit,nonce_hash,auth_version_at_issue)
      VALUES ($1,$2,'LOGIN_MFA','ISSUED',now()+interval '5 minutes',5,repeat('f',64),1)`, [badChallenge, account]);
    await db.query(`INSERT INTO ops.delivery_intents
      (id,recipient_user_id,target_scope_key,channel,template_key,state,logical_key,next_attempt_at,
       scope_kind,scope_ref,account_user_id,auth_challenge_id)
      VALUES ($1,$2,$3,'EMAIL','EMAIL_VERIFY','QUEUED',$4,now(),'ACCOUNT',$3,$2,$5)`,
    [badIntent, account, `account:${account}`, `email-verify:${badChallenge}`, badChallenge]);
    await deliverRegistrationMail(pool, lockProof, async () => { calls++; return 'ACCEPTED'; });
    assert.equal(calls, 2);
    const cancelled = await db.query('SELECT state FROM ops.delivery_intents WHERE id=$1', [badIntent]);
    assert.equal(cancelled.rows[0].state, 'CANCELLED');

    await registrationTransaction(pool, 'trustsign_app', tx =>
      rotateRegistrationProof(tx, email, keys, randomUUID()));
    const { rows: [next] } = await db.query(
      "SELECT id FROM ops.delivery_intents WHERE account_user_id=$1 AND state='QUEUED'", [account]);
    await deliverRegistrationMail(pool, lockProof, async () => {
      await db.query(`UPDATE ops.delivery_attempts
        SET started_at=clock_timestamp()-interval '40 seconds',
            lease_expires_at=clock_timestamp()-interval '1 second'
        WHERE intent_id=$1 AND attempt_state='SENDING'`, [next.id]);
      return 'ACCEPTED';
    });
    const stale = await db.query(`SELECT i.state,a.attempt_state
      FROM ops.delivery_intents i JOIN ops.delivery_attempts a ON a.intent_id=i.id
      WHERE i.id=$1 AND a.attempt_no=1`, [next.id]);
    assert.deepEqual(stale.rows, [{ state: 'UNKNOWN', attempt_state: 'UNKNOWN' }]);

    const nonce = await registrationTransaction(pool, 'trustsign_app', tx =>
      rotateRegistrationProof(tx, email, keys, randomUUID()));
    const { rows: [current] } = await db.query(`
      SELECT id,auth_version_at_issue FROM iam.auth_challenges WHERE user_id=$1 AND state='ISSUED'`, [account]);
    const code = deriveCode(keys.derivation, { userId: account, challengeId: current.id,
      email, authVersion: current.auth_version_at_issue });
    const result = await completeRegistration(pool, {
      email, code, nonce, password: 'synthetic-password-for-p01b', displayName: 'Synthetic', correlationId: randomUUID(),
    }, keys.verifier, async password => {
      await registrationTransaction(pool, 'trustsign_app', tx =>
        rotateRegistrationProof(tx, email, keys, randomUUID()));
      return argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    });
    assert.equal(result, false);
    assert.equal((await db.query('SELECT 1 FROM iam.password_credentials WHERE user_id=$1', [account])).rowCount, 0);
    const queued = await db.query(
      "SELECT id FROM ops.delivery_intents WHERE account_user_id=$1 AND state='QUEUED'", [account],
    );
    const retryId = queued.rows[0].id;
    for (let index = 1; index <= 3; index++) {
      await db.query('UPDATE ops.delivery_intents SET next_attempt_at=now() WHERE id=$1', [retryId]);
      await deliverRegistrationMail(pool, lockProof, async () => 'NO_SEND');
      const { rows: [retryState] } = await db.query(`SELECT state,attempt_count,
        round(extract(epoch FROM next_attempt_at-updated_at))::int AS delay
        FROM ops.delivery_intents WHERE id=$1`, [retryId]);
      assert.deepEqual(retryState, {
        state: index < 3 ? 'QUEUED' : 'FAILED', attempt_count: index, delay: index < 3 ? index * 30 : null,
      });
    }
    assert.equal(await deliverRegistrationMail(pool, lockProof, async () => {
      assert.fail('terminal intent must not send');
    }), false);

    await registrationTransaction(pool, 'trustsign_app', tx =>
      rotateRegistrationProof(tx, email, keys, randomUUID()));
    const { rows: [abandoned] } = await db.query(
      "SELECT id,scope_ref FROM ops.delivery_intents WHERE account_user_id=$1 AND state='QUEUED'", [account]);
    await db.query(`UPDATE ops.delivery_intents SET state='SENDING',next_attempt_at=NULL,attempt_count=1
      WHERE id=$1`, [abandoned.id]);
    await db.query(`INSERT INTO ops.delivery_attempts
      (id,intent_id,attempt_no,provider,attempt_state,fence,started_at,scope_kind,scope_ref,
       account_user_id,lease_expires_at,provider_account_ref)
      VALUES ($1,$2,1,'smtp','SENDING',$3,now()-interval '2 minutes','ACCOUNT',$4,$5,
        now()-interval '1 minute','local-mailpit')`, [randomUUID(), abandoned.id, randomUUID(), abandoned.scope_ref, account]);
    assert.equal(await deliverRegistrationMail(pool, lockProof, async () => {
      assert.fail('reconciliation must not send');
    }), false);
    const recovered = await db.query('SELECT attempt_state FROM ops.delivery_attempts WHERE intent_id=$1', [abandoned.id]);
    assert.deepEqual(recovered.rows, [{ attempt_state: 'UNKNOWN' }]);
  } finally {
    await pool.end();
    try {
      if (account) {
        await db.query('BEGIN');
        for (const [table, column] of [
          ['ops.delivery_attempts','account_user_id'], ['ops.delivery_intents','account_user_id'],
          ['ops.audit_events','account_user_id'], ['iam.auth_challenges','user_id'], ['iam.users','id'],
        ]) await db.query(`DELETE FROM ${table} WHERE ${column}=$1`, [account]);
        await db.query('COMMIT');
      }
    } finally { await db.end(); }
  }
});
