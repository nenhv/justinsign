import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import pg from 'pg';
import { generateSync } from 'otplib';
import { readdir, utimes } from 'node:fs/promises';
import { join } from 'node:path';
import { secretFixture } from './totp-fixture.mjs';
import { createTotpStore } from '../src/infrastructure/secrets/totp.ts';
import {
  createAuthenticationService, createEnrollmentService, reconcileEnrollmentSeeds,
} from '../src/modules/iam/authentication/authentication.service.ts';
import { connectFixture } from '../scripts/fixture.mjs';
import { createApp } from '../src/app.ts';
import { assertDatabaseReady } from '../src/infrastructure/database/readiness.ts';
import { deriveCode } from '../src/modules/iam/registration/email-proof.ts';
import { createRegistrationService } from '../src/modules/iam/registration/registration.service.ts';

const origin = 'https://localhost:53001';
const digest = value => createHash('sha256').update(value).digest('hex');

async function fixture(t, enrollment = false) {
  let store;
  const db = await connectFixture();
  const pool = new pg.Pool({ connectionString: process.env.P01A_DATABASE_URL });
  const config = { origin, derivation: randomBytes(32), verifier: randomBytes(32) };
  const csrfKey = randomBytes(32);
  const registration = createRegistrationService(pool, config);
  const users = [];
  let server;
  let base;
  t.after(async () => {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    await pool.end();
    try {
      await db.query('ROLLBACK');
      await db.query('BEGIN');
      for (const [table, column] of [
        ['ops.delivery_attempts','account_user_id'], ['ops.delivery_intents','account_user_id'],
        ['ops.audit_events','account_user_id'], ['iam.auth_challenges','user_id'],
        ['iam.mfa_credentials','user_id'], ['iam.sessions','user_id'],
        ['iam.password_credentials','user_id'], ['iam.memberships','user_id'],
        ['iam.workspaces','personal_owner_user_id'], ['iam.users','id'],
      ]) await db.query(`DELETE FROM ${table} WHERE ${column}=ANY($1::uuid[])`, [users]);
      await db.query('COMMIT');
    } finally { await db.end(); }
  });
  const files = enrollment && await secretFixture(t);
  await assertDatabaseReady(pool, true);

  async function account(pending = false) {
    const email = 'proof-' + randomUUID() + '@example.test';
    const password = randomBytes(24).toString('hex');
    const displayName = 'Synthetic';
    const context = { ip: '127.0.0.1', correlationId: randomUUID() };
    const nonce = await registration.registerAccount({ email, displayName }, context);
    const { rows: [row] } = await db.query(`SELECT u.id,c.id AS challenge,u.auth_version
      FROM iam.users u JOIN iam.auth_challenges c ON c.user_id=u.id WHERE u.email_normalized=$1`, [email]);
    users.push(row.id);
    if (!pending) {
      const code = deriveCode(config.derivation, {
        userId: row.id, challengeId: row.challenge, email, authVersion: row.auth_version,
      });
      assert.ok(await registration.verifyEmailProof({ email, password, displayName, nonce, code }, context));
    }
    return { id: row.id, input: { email, password } };
  }

  async function restart() {
    if (server) await new Promise(resolve => server.close(resolve));
    store = files ? await createTotpStore(files) : undefined;
    if (store) await reconcileEnrollmentSeeds(pool, store);
    server = createApp({ pool, config, loginProof: { csrfKey, store } }).listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = 'http://127.0.0.1:' + server.address().port + '/api/v1/auth';
  }
  await restart();
  const login = (input, headers = {}, suffix = '') => fetch(base + '/login' + suffix, {
    method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers },
    body: typeof input === 'string' ? input : JSON.stringify(input),
  });
  const read = (cookie, suffix = '', method = 'GET') =>
    fetch(base + '/sessions' + suffix, { method, headers: { cookie } });
  const enroll = (headers, body, factorId) => {
    const suffix = factorId ? '/' + factorId + '/confirm' : '';
    return fetch(base + '/mfa/enrollment' + suffix, {
      method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
    });
  };
  return { db, pool, csrfKey, account, login, read, restart, enroll, files, get store() { return store; } };
}

function token(response, name) {
  const cookies = response.headers.getSetCookie();
  const matches = cookies.filter(line => line.startsWith('__Host-ts-' + name + '='));
  assert.equal(matches.length, 1);
  const [pair, ...attributes] = matches[0].split('; ');
  for (const flag of ['Secure', 'SameSite=Strict', 'Path=/']) assert.ok(attributes.includes(flag));
  assert.equal(attributes.includes('HttpOnly'), name !== 'csrf');
  assert.ok(!attributes.some(attr => attr.startsWith('Domain=')));
  return pair;
}

async function denied(response, status) {
  assert.equal(response.status, status);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.ok(!response.headers.has('set-cookie'));
  assert.match(response.headers.get('content-type'), /^application\/problem\+json/);
  const problem = await response.json();
  assert.equal(problem.status, status);
  assert.equal(problem.code, {401:'UNAUTHENTICATED',403:'FORBIDDEN',409:'CONFLICT',410:'EXPIRED',422:'VALIDATION_ERROR',
    429:'RATE_LIMITED',503:'SERVICE_UNAVAILABLE'}[status]);
  assert.deepEqual(Object.keys(problem).sort(), ['code','correlationId','status','title','type']);
}

test('TC01/07/12 PASSWORD, signed CSRF, scoped keyset pagination and live guard', async t => {
  const { account, db, login, read, csrfKey } = await fixture(t);
  const user = await account();
  const other = await account();
  const first = await login(user.input);
  assert.equal(first.status, 200);
  const cookie = token(first, 'session');
  const body = await first.json();
  const hash = digest(cookie.split('=')[1]);
  const { rows: [session] } = await db.query('SELECT * FROM iam.sessions WHERE token_hash=$1', [hash]);
  assert.equal(session.user_id, user.id);
  assert.equal(session.expires_at - session.authenticated_at, 86400000);
  assert.equal(session.idle_expires_at - session.authenticated_at, 1800000);
  const signature = createHmac('sha256', csrfKey).update(hash + ':' + session.auth_version).digest('base64url');
  assert.ok(token(first, 'csrf').endsWith('=' + signature));
  assert.equal(token(first, 'preauth'), '__Host-ts-preauth=');
  const self = { userId: user.id, email: user.input.email, displayName: 'Synthetic', status: 'ACTIVE', emailVerified: true };
  const currentSession = { sessionId: session.id, authenticationLevel: 'PASSWORD', expiresAt: session.expires_at.toISOString() };
  assert.deepEqual(body, { ...currentSession, user: self });
  assert.equal((await login(other.input)).status, 200);
  const second = await login(user.input);
  const secondId = (await second.json()).sessionId;
  const { rows: facts } = await db.query(`SELECT resource_id FROM ops.audit_events
    WHERE account_user_id=$1 AND actor_kind='PREAUTH' AND actor_role='PREAUTH' AND actor_user_id IS NULL
      AND event_type='loginPassword' AND outcome='SUCCESS' AND resource_type='session' AND safe_metadata='{}'`, [user.id]);
  assert.deepEqual(facts.map(row => row.resource_id).sort(), [session.id, secondId].sort());
  const page = await (await read(cookie, '?limit=1')).json();
  assert.deepEqual(page.currentSession, currentSession);
  assert.deepEqual(page.user, self);
  assert.equal(page.mfaEnrolled, false);
  assert.equal(page.items.length, 1);
  assert.equal(page.items[0].sessionId, secondId);
  assert.equal(page.items[0].current, false);
  assert.ok(page.nextCursor);
  const last = await (await read(cookie, '?limit=1&cursor=' + page.nextCursor)).json();
  assert.equal(last.nextCursor, null);
  assert.equal(last.items[0].sessionId, session.id);
  assert.equal(last.items[0].current, true);
  assert.equal(last.items[0].active, true);
  for (const query of ['?limit=0','?limit=101','?limit=1&limit=1','?cursor=bad','?userId=' + other.id]) {
    await denied(await read(cookie, query), 422);
  }
  for (const method of ['HEAD','OPTIONS','POST']) assert.equal((await read(cookie, '', method)).status, 404);
  await denied(await read(cookie + '; ' + cookie), 401);
  await denied(await read('__Host-ts-session=' + session.id), 401);
  await db.query('UPDATE iam.sessions SET revoked_at=clock_timestamp() WHERE id=$1', [secondId]);
  await denied(await read(token(second, 'session')), 401);
  assert.equal((await (await read(cookie)).json()).items[0].active, false);
  await db.query('UPDATE iam.users SET auth_version=auth_version+1 WHERE id=$1', [user.id]);
  await denied(await read(cookie), 401);
});

test('TC02/14 generic failures, durable block, independent admission and fixed window', async t => {
  const { account, login, db, restart } = await fixture(t);
  const user = await account();
  const pending = await account(true);
  const disabled = await account();
  await db.query("UPDATE iam.users SET status='DISABLED',disabled_at=clock_timestamp() WHERE id=$1", [disabled.id]);
  const unknown = { ...user.input, email: randomUUID() + '@example.test' };
  for (const input of [pending.input, disabled.input, unknown]) await denied(await login(input), 401);
  const wrong = { ...user.input, password: randomUUID() };
  for (let i = 0; i < 5; i++) await denied(await login(wrong), 401);
  const budget = async () => (await db.query(`SELECT failed_attempt_count,blocked_until,
    blocked_until-failure_window_started_at=interval '15 minutes' AS fixed
    FROM iam.password_credentials WHERE user_id=$1`, [user.id])).rows[0];
  const before = await budget();
  assert.equal(before.failed_attempt_count, 5);
  assert.ok(before.fixed);
  await restart();
  await denied(await login(user.input), 401);
  assert.deepEqual(await budget(), before);
  const facts = await db.query(`SELECT outcome FROM ops.audit_events WHERE account_user_id=$1
    AND event_type='loginPassword' AND actor_kind='PREAUTH' AND actor_user_id IS NULL AND safe_metadata='{}'`, [user.id]);
  assert.deepEqual(facts.rows, Array(5).fill({ outcome: 'DENIED' }));
  assert.equal((await db.query('SELECT id FROM iam.sessions WHERE user_id=$1', [user.id])).rowCount, 0);
  await db.query(`UPDATE iam.password_credentials SET failure_window_started_at=clock_timestamp()-interval '16 minutes',
    blocked_until=clock_timestamp()-interval '1 minute' WHERE user_id=$1`, [user.id]);
  assert.equal((await login(user.input)).status, 200);
  assert.equal((await budget()).failed_attempt_count, 0);
  for (let i = 0; i < 10; i++) await denied(await login(unknown), 401);
  await denied(await login({ ...unknown, email: unknown.email.replace('test','TEST') }), 429);
});

test('TC02/03/12 HTTP boundaries deny before auth and fail closed on database outage', async t => {
  const { account, login, pool, read } = await fixture(t);
  const { input } = await account();
  for (const value of ['null','https://other.test','']) await denied(await login(input, {origin:value}), 403);
  await denied(await login(input, {'content-type':'text/plain'}), 422);
  await denied(await login(input, {'content-encoding':'gzip'}), 422);
  await denied(await login(input, {}, '?role=ADMIN'), 422);
  for (const invalid of ['{', 'x'.repeat(8200), { ...input, extra: 1 },
    '{"email":"extra",' + JSON.stringify(input).slice(1)]) await denied(await login(invalid), 422);
  const result = await login(input);
  assert.equal(result.status, 200);
  const cookie = token(result, 'session');
  const original = pool.connect;
  pool.connect = async () => { throw new Error('synthetic outage'); };
  try {
    await denied(await read(cookie), 503);
    await denied(await login(input), 503);
  } finally { pool.connect = original; }
});

async function activateFactor(db, userId) {
  await db.query(`INSERT INTO iam.mfa_credentials
    (id,user_id,kind,vault_secret_ref,verified_at,state,last_accepted_counter)
    VALUES ($1,$2,'TOTP','synthetic-unavailable',clock_timestamp(),'ACTIVE',1)`, [randomUUID(),userId]);
}

test('TC03/07/11 preauth only, same-browser rotation across subjects, durable issue limit', async t => {
  const { account, db, login, read, restart } = await fixture(t);
  const a = await account();
  const b = await account();
  await activateFactor(db, a.id);
  await activateFactor(db, b.id);
  async function challenge(user, previous) {
    const result = await login(user.input, previous ? {cookie:previous} : {});
    assert.equal(result.status, 200);
    assert.equal(token(result, 'session'), '__Host-ts-session=');
    assert.equal(token(result, 'csrf'), '__Host-ts-csrf=');
    const cookie = token(result, 'preauth');
    const body = await result.json();
    assert.deepEqual(Object.keys(body).sort(), ['challengeId','expiresAt','status']);
    assert.equal(body.status, 'CHALLENGE');
    const { rows: [proof] } = await db.query(`SELECT c.* FROM iam.auth_challenges c
      JOIN ops.audit_events a ON a.resource_id=c.id AND a.account_user_id=c.user_id AND a.outcome='PENDING'
      WHERE c.user_id=$1 AND c.id=$2 AND c.purpose='LOGIN_MFA'`, [user.id,body.challengeId]);
    assert.equal(proof.expires_at - proof.created_at, 300000);
    assert.equal(proof.expires_at.toISOString(), body.expiresAt);
    assert.ok(proof.nonce_hash === digest(cookie.split('=')[1]));
    await denied(await read(cookie), 401);
    return { cookie, id: proof.id };
  }
  const old = await challenge(a);
  const separate = await challenge(a);
  const next = await challenge(b, old.cookie);
  const newer = await challenge(b, next.cookie);
  for (const [proof,state] of [[old,'REVOKED'],[separate,'ISSUED'],[next,'REVOKED'],[newer,'ISSUED']]) {
    const { rows: [row] } = await db.query('SELECT state,nonce_hash IS NULL AS scrubbed FROM iam.auth_challenges WHERE id=$1',
      [proof.id]);
    assert.deepEqual(row, {state,scrubbed:state==='REVOKED'});
  }
  for (let i=0; i<3; i++) await challenge(b);
  await restart();
  await denied(await login(b.input), 401);
  assert.equal((await db.query('SELECT id FROM iam.sessions WHERE user_id IN ($1,$2)', [a.id,b.id])).rowCount, 0);
});

async function waitForLock(db) {
  const deadline = Date.now() + 2000;
  while (Date.now() < deadline) {
    const { rowCount } = await db.query(`SELECT 1 FROM pg_stat_activity
      WHERE pg_backend_pid()=ANY(pg_blocking_pids(pid))`);
    if (rowCount) return;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.fail('Expected request waiting on fixture lock');
}

test('TC11/12 recheck after password KDF and after waiting past idle expiry', async t => {
  const { account, db, login, read } = await fixture(t);
  const { id, input } = await account();
  for (const change of [
    'UPDATE iam.password_credentials SET credential_version=credential_version+1 WHERE user_id=$1',
    'UPDATE iam.users SET auth_version=auth_version+1 WHERE id=$1',
  ]) {
    await db.query('BEGIN');
    await db.query('SELECT id FROM iam.users WHERE id=$1 FOR UPDATE', [id]);
    const pending = login(input);
    await waitForLock(db);
    await db.query(change, [id]);
    await db.query('COMMIT');
    await denied(await pending, 401);
  }
  const response = await login(input);
  const cookie = token(response, 'session');
  const {sessionId} = await response.json();
  await db.query('BEGIN');
  await db.query('SELECT id FROM iam.sessions WHERE id=$1 FOR UPDATE', [sessionId]);
  const pending = read(cookie);
  await waitForLock(db);
  await db.query(`UPDATE iam.sessions SET idle_expires_at=clock_timestamp() + interval '50 milliseconds'
    WHERE id=$1`, [sessionId]);
  await db.query('SELECT pg_sleep(0.08)');
  await db.query('COMMIT');
  await denied(await pending, 401);
  await denied(await read(cookie), 401);
  await db.query('BEGIN');
  await db.query('SELECT id FROM iam.users WHERE id=$1 FOR UPDATE', [id]);
  const racing = login(input);
  await waitForLock(db);
  await activateFactor(db, id);
  await db.query('COMMIT');
  await denied(await racing, 401);
  assert.equal((await db.query('SELECT id FROM iam.sessions WHERE user_id=$1', [id])).rowCount, 1);
});

test('TC01/02/03 atomic login audit failures roll back session, counter and challenge', async t => {
  const { account, db, pool, csrfKey } = await fixture(t);
  const { id, input } = await account();
  const login = createAuthenticationService(pool, csrfKey);
  const failAudit = async data => assert.rejects(login(data, 'local', null), {code:'23502', column:'correlation_id'});
  await failAudit(input);
  await failAudit({ ...input, password:randomUUID() });
  await activateFactor(db, id);
  await failAudit(input);
  const {rows} = await db.query(`SELECT failed_attempt_count,
    (SELECT count(*)::int FROM iam.sessions WHERE user_id=$1) AS sessions,
    (SELECT count(*)::int FROM iam.auth_challenges WHERE user_id=$1 AND purpose='LOGIN_MFA') AS challenges
    FROM iam.password_credentials WHERE user_id=$1`, [id]);
  assert.deepEqual(rows, [{failed_attempt_count:0,sessions:0,challenges:0}]);
});

test('TC01/07/12 equal timestamp, monotonic renewal, absolute expiry, factor and disabled guards', async t => {
  const { account, db, login, read } = await fixture(t);
  const { id, input } = await account();
  const pair = await Promise.all([login(input), login(input)]);
  const ids = [];
  for (const response of pair) {
    assert.equal(response.status, 200);
    ids.push((await response.json()).sessionId);
  }
  const cookie = token(pair[0], 'session');
  const { rows: [before] } = await db.query(`UPDATE iam.sessions SET
    created_at='2026-01-01T12:00:00.123456Z',idle_expires_at=clock_timestamp()+interval '1 minute'
    WHERE user_id=$1 RETURNING last_seen_at,idle_expires_at`, [id]);
  const page = await (await read(cookie, '?limit=1')).json();
  const next = await (await read(cookie, '?cursor=' + page.nextCursor)).json();
  assert.deepEqual([page.items[0].sessionId, next.items[0].sessionId], [...ids].sort());
  assert.equal(next.nextCursor, null);
  const { rows: [after] } = await db.query('SELECT last_seen_at,idle_expires_at FROM iam.sessions WHERE id=$1', [ids[0]]);
  assert.ok(after.last_seen_at >= before.last_seen_at && after.idle_expires_at > before.idle_expires_at);
  await db.query(`UPDATE iam.sessions SET authenticated_at=clock_timestamp()-interval '25 hours',
    expires_at=clock_timestamp()-interval '1 hour',idle_expires_at=clock_timestamp()-interval '2 hours'
    WHERE id=$1`, [ids[1]]);
  await denied(await read(token(pair[1], 'session')), 401);
  await activateFactor(db, id);
  await denied(await read(cookie), 401);
  // This row models an existing MFA session only. No provider or elevation is exercised.
  await db.query(`UPDATE iam.sessions SET authentication_level='MFA',mfa_at=clock_timestamp() WHERE id=$1`, [ids[0]]);
  const snapshot = await (await read(cookie)).json();
  assert.equal(snapshot.mfaEnrolled, true);
  assert.equal(snapshot.currentSession.authenticationLevel, 'MFA');
  await db.query("UPDATE iam.users SET status='DISABLED',disabled_at=clock_timestamp() WHERE id=$1", [id]);
  await denied(await read(cookie), 401);
});

test('TC11/13 concurrent issue cap and retained terminal challenge failures', async t => {
  const { account, db, login, restart } = await fixture(t);
  const { id, input } = await account();
  await activateFactor(db, id);
  for (let index = 0; index < 4; index++) assert.equal((await login(input)).status, 200);
  const race = await Promise.all([login(input), login(input)]);
  assert.deepEqual(race.map(response => response.status).sort(), [200,401]);
  const { rows } = await db.query(`SELECT id FROM iam.auth_challenges WHERE user_id=$1 AND purpose='LOGIN_MFA'`, [id]);
  assert.equal(rows.length, 5);
  await db.query(`UPDATE iam.auth_challenges SET state='REVOKED',nonce_hash=NULL,
    attempt_count=CASE WHEN id IN ($2,$3) THEN 5 ELSE 0 END,
    created_at=clock_timestamp()-interval '906 seconds',expires_at=clock_timestamp()-interval '606 seconds'
    WHERE user_id=$1 AND purpose='LOGIN_MFA'`, [id,rows[0].id,rows[1].id]);
  await restart();
  await denied(await login(input), 401);
  await db.query(`UPDATE iam.auth_challenges SET created_at=clock_timestamp()-interval '21 minutes',
    expires_at=clock_timestamp()-interval '16 minutes' WHERE id=$1`, [rows[0].id]);
  assert.equal((await login(input)).status, 200);
});

function authHeaders(response) {
  const csrf = token(response, 'csrf');
  return { cookie: token(response, 'session') + '; ' + csrf, 'x-csrf-token': csrf.split('=')[1] };
}

async function begin(f, headers, user) {
  const response = await f.enroll(headers, {currentPassword:user.input.password});
  assert.equal(response.status, 201);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.ok(!response.headers.has('set-cookie'));
  const body = await response.json();
  assert.deepEqual(Object.keys(body).sort(), ['expiresAt','factorId','provisioningUri']);
  const uri = new URL(body.provisioningUri);
  assert.equal(uri.protocol, 'otpauth:');
  const secret = uri.searchParams.get('secret');
  assert.ok(secret && secret.length === 32);
  const { rows: [row] } = await f.db.query('SELECT * FROM iam.mfa_credentials WHERE id=$1', [body.factorId]);
  assert.equal(row.state, 'PENDING');
  assert.equal(row.enrollment_expires_at.toISOString(), body.expiresAt);
  assert.equal(row.enrollment_expires_at - row.created_at, 600000);
  assert.ok(!JSON.stringify(row).includes(secret));
  const epoch = Math.floor(Date.now()/1000);
  const code = generateSync({secret,epoch});
  const valid = [-30,0,30].map(offset => generateSync({secret, epoch:epoch+offset}));
  const bad = ['111111','222222','333333','444444'].find(value => !valid.includes(value));
  return { factorId:body.factorId, code, bad, epoch, ref:row.vault_secret_ref };
}

test('TC05/06/07/12 T04 concurrent confirmation consumes counter, rotates session and appends self audit', async t => {
  const f = await fixture(t, true);
  const user = await f.account();
  const first = authHeaders(await f.login(user.input));
  const second = authHeaders(await f.login(user.input));
  const { factorId, code, epoch } = await begin(f, first, user);
  await f.restart();
  const attempts = await Promise.all([f.enroll(first,{code},factorId), f.enroll(first,{code},factorId)]);
  assert.deepEqual(attempts.map(r=>r.status).sort(), [200,401]);
  const success = attempts.find(r=>r.status===200);
  const current = authHeaders(success);
  assert.ok(current.cookie !== first.cookie && current['x-csrf-token'] !== first['x-csrf-token']);
  assert.equal(token(success,'preauth'), '__Host-ts-preauth=');
  const body = await success.json();
  assert.deepEqual(Object.keys(body).sort(), ['authenticationLevel','expiresAt','sessionId','user']);
  assert.equal(body.authenticationLevel, 'MFA');
  for (const previous of [first, second]) await denied(await f.read(previous.cookie),401);
  const snapshot = await (await f.read(current.cookie)).json();
  assert.equal(snapshot.currentSession.sessionId, body.sessionId);
  assert.equal(snapshot.mfaEnrolled, true);
  assert.equal(snapshot.items.filter(item=>item.active).length, 1);
  assert.ok(!JSON.stringify(snapshot).includes('otpauth'));
  await denied(await f.enroll(current,{currentPassword:user.input.password}),409);
  const { rows: [factor] } = await f.db.query(`SELECT f.state,f.last_accepted_counter,u.auth_version,
    (SELECT count(*)::int FROM iam.sessions WHERE user_id=u.id AND revoked_at IS NOT NULL) AS revoked
    FROM iam.mfa_credentials f JOIN iam.users u ON f.user_id=u.id WHERE f.id=$1`, [factorId]);
  assert.deepEqual(factor, {state:'ACTIVE',last_accepted_counter:String(Math.floor(epoch/30)),auth_version:'2',revoked:2});
  const audit = await f.db.query(`SELECT event_type,outcome FROM ops.audit_events WHERE resource_id=$1
    AND actor_kind='ACCOUNT' AND actor_role='SELF' AND actor_user_id=account_user_id AND account_user_id=$2
    AND safe_metadata='{}' ORDER BY occurred_at`, [factorId,user.id]);
  assert.deepEqual(audit.rows, [{event_type:'beginMfaEnrollment',outcome:'PENDING'},
    {event_type:'confirmMfaEnrollment',outcome:'SUCCESS'}]);
});

test('TC06/14 T04 Origin, proof, wrong session, expired factor and shared password budget', async t => {
  const f = await fixture(t, true);
  const user = await f.account();
  const other = await f.account();
  const first = authHeaders(await f.login(user.input));
  const second = authHeaders(await f.login(user.input));
  const foreign = authHeaders(await f.login(other.input));
  const input = { currentPassword:user.input.password };
  await denied(await f.enroll({}, input),401);
  await denied(await f.enroll({...first,origin:'https://other.test'}, input),403);
  await denied(await f.enroll({cookie:first.cookie}, input),403);
  await denied(await f.enroll({...first,'x-csrf-token':second['x-csrf-token']}, input),403);
  const mixed = second.cookie.split(';')[0] + ';' + first.cookie.split(';')[1];
  await denied(await f.enroll({...first,cookie:mixed}, input),403);
  await denied(await f.enroll(first,{...input, userId:user.id}),422);
  const proof = await begin(f,first,user);
  for (const headers of [second,foreign]) await denied(await f.enroll(headers,{code:proof.bad},proof.factorId),403);
  await denied(await f.enroll(first,{code:'abcdef'},proof.factorId),422);
  await denied(await f.enroll(first,{code:proof.code},'invalid'),422);
  await denied(await f.enroll(first,{code:proof.code},randomUUID()),403);
  const {rows:[factor]} = await f.db.query('SELECT failed_attempt_count FROM iam.mfa_credentials WHERE id=$1',
    [proof.factorId]);
  assert.equal(factor.failed_attempt_count,0);
  // Delay the second, decisive transaction beyond expiration.
  const originalLoad = f.store.load;
  f.store.load = async (...args) => {
    const verify = await originalLoad(...args);
    await f.db.query('BEGIN');
    await f.db.query('SELECT id FROM iam.users WHERE id=$1 FOR UPDATE',[user.id]);
    return verify;
  };
  const waiting = f.enroll(first,{code:proof.code},proof.factorId);
  await waitForLock(f.db);
  await f.db.query(`UPDATE iam.mfa_credentials SET enrollment_expires_at=clock_timestamp()+interval '40 ms'
    WHERE id=$1`,[proof.factorId]);
  await f.db.query('SELECT pg_sleep(0.06)');
  await f.db.query('COMMIT');
  await denied(await waiting,410);
  assert.equal((await readdir(f.files.root)).length,0);
  for (let i=0;i<4;i++) await denied(await f.login({...user.input,password:randomUUID()}),401);
  await denied(await f.enroll(first,{currentPassword:randomUUID()}),403);
  await denied(await f.login(user.input),401);
  await denied(await f.enroll(first,input),429);
  const {rowCount} = await f.db.query(`SELECT id FROM ops.audit_events WHERE account_user_id=$1
    AND event_type='beginMfaEnrollment' AND outcome='DENIED' AND actor_user_id=$1`, [user.id]);
  assert.equal(rowCount,1);
});

test('TC06/11 T04 stale credential after staging cannot create a factor or renew an expired session', async t => {
  const f = await fixture(t, true);
  const user = await f.account();
  const headers = authHeaders(await f.login(user.input));
  const stage = f.store.stage;
  const input = { currentPassword: user.input.password };
  f.store.stage = async identity => {
    const staged = await stage(identity);
    await f.db.query('UPDATE iam.password_credentials SET credential_version=credential_version+1 WHERE user_id=$1',
      [user.id]);
    return staged;
  };
  await denied(await f.enroll(headers, input), 409);
  f.store.stage = async identity => {
    const staged = await stage(identity);
    await f.db.query('UPDATE iam.sessions SET idle_expires_at=clock_timestamp() WHERE user_id=$1', [user.id]);
    return staged;
  };
  await denied(await f.enroll(headers, input), 401);
  await denied(await f.read(headers.cookie), 401);
  assert.equal((await readdir(f.files.root)).length, 0);
  assert.equal((await f.db.query('SELECT id FROM iam.mfa_credentials WHERE user_id=$1', [user.id])).rowCount, 0);
});

test('TC10 T04 five concurrent failures revoke and three begins survive restart across sessions', async t => {
  const f = await fixture(t,true);
  const user = await f.account();
  const a = authHeaders(await f.login(user.input));
  const b = authHeaders(await f.login(user.input));
  const proof = await begin(f,a,user);
  const attempts = await Promise.all(Array.from({length:5},()=>f.enroll(a,{code:proof.bad},proof.factorId)));
  assert.deepEqual(attempts.map(r=>r.status).sort(),[401,401,401,401,429]);
  await denied(await f.enroll(a,{code:proof.code},proof.factorId),429);
  const {rows:[row]} = await f.db.query(`SELECT state,failed_attempt_count,
    (SELECT count(*)::int FROM ops.audit_events WHERE resource_id=$1 AND outcome='DENIED') AS denials
    FROM iam.mfa_credentials WHERE id=$1`,[proof.factorId]);
  assert.deepEqual(row,{state:'REVOKED',failed_attempt_count:5,denials:5});
  assert.equal((await readdir(f.files.root)).length,0);
  const second = await begin(f,a,user);
  const third = await begin(f,b,user);
  assert.deepEqual(await readdir(f.files.root),[third.ref]);
  await denied(await f.enroll(a,{code:second.code},second.factorId),409);
  await f.restart();
  await denied(await f.enroll(a,{currentPassword:user.input.password}),429);
  assert.deepEqual(await readdir(f.files.root),[third.ref]);
});

function context(headers) {
  return { token: headers.cookie.split(';')[0].split('=')[1], csrf: headers['x-csrf-token'],
    header: headers['x-csrf-token'], ip:'local', correlationId:randomUUID() };
}

test('TC06/14 T04 staging fault, PG audit rollback and ambiguous commit retain only referenced seeds', async t => {
  const f = await fixture(t,true);
  const user = await f.account();
  const headers = authHeaders(await f.login(user.input));
  const stage = f.store.stage;
  f.store.stage = async () => { throw new Error('Synthetic failure'); };
  await denied(await f.enroll(headers,{currentPassword:user.input.password}),503);
  f.store.stage = stage;
  const service = createEnrollmentService(f.pool, f.csrfKey, f.store);
  const invalidAudit = { ...context(headers), correlationId:null };
  const failsAudit = { code:'23502', column:'correlation_id' };
  await assert.rejects(service.beginMfaEnrollment(invalidAudit,user.input.password), failsAudit);
  assert.equal((await readdir(f.files.root)).length,0);

  // Deliver the real COMMIT, then lose its acknowledgement only for the insertion.
  let lost = 0;
  const fault = {
    async connect() {
      const client = await f.pool.connect();
      let inserted = false;
      return {
        release: broken => client.release(broken),
        async query(sql, values) {
          const result = await client.query(sql, values);
          if (sql.includes('INSERT INTO iam.mfa_credentials')) inserted = true;
          if (sql === 'COMMIT' && inserted) {
            lost++;
            throw new Error('Lost acknowledgement');
          }
          return result;
        },
      };
    },
  };
  const ambiguous = createEnrollmentService(fault, f.csrfKey, f.store);
  await assert.rejects(ambiguous.beginMfaEnrollment(context(headers), user.input.password), /Lost acknowledgement/);
  assert.equal(lost,1);
  const {rows:[pending]} = await f.db.query(`SELECT id,vault_secret_ref FROM iam.mfa_credentials
    WHERE user_id=$1 AND state='PENDING'`,[user.id]);
  assert.deepEqual(await readdir(f.files.root),[pending.vault_secret_ref]);
  const proof = await begin(f, headers, user);
  await assert.rejects(service.confirmMfaEnrollment(invalidAudit, proof.factorId, proof.code),failsAudit);
  const {rows:[state]} = await f.db.query(`SELECT u.auth_version,m.state,m.last_accepted_counter FROM iam.users u
    JOIN iam.mfa_credentials m ON m.user_id=u.id WHERE m.id=$1`, [proof.factorId]);
  assert.deepEqual(state,{auth_version:'1',state:'PENDING',last_accepted_counter:null});
  assert.equal((await f.read(headers.cookie)).status,200);
  assert.equal((await f.enroll(headers,{code:proof.code},proof.factorId)).status,200);
});

test('TC06/14 T04 restart only retires aged orphan and expired pending, preserving live references', async t => {
  const f = await fixture(t,true);
  const a = await f.account();
  const b = await f.account();
  const c = await f.account();
  const headers = authHeaders(await f.login(a.input));
  const active = await begin(f,headers,a);
  assert.equal((await f.enroll(headers,{code:active.code},active.factorId)).status,200);
  const expired = await begin(f,authHeaders(await f.login(b.input)),b);
  const pending = await begin(f,authHeaders(await f.login(c.input)),c);
  await f.db.query('UPDATE iam.mfa_credentials SET enrollment_expires_at=clock_timestamp() WHERE id=$1',
    [expired.factorId]);
  await f.store.stage({userId:a.id,factorId:randomUUID()});
  const old = new Date(Date.now()-960000);
  for (const name of await readdir(f.files.root)) await utimes(join(f.files.root,name),old,old);
  const fresh = await f.store.stage({userId:a.id,factorId:randomUUID()});
  await f.restart();
  assert.deepEqual((await readdir(f.files.root)).sort(),[pending.ref,active.ref,fresh.ref].sort());
  assert.equal((await f.db.query('SELECT state FROM iam.mfa_credentials WHERE id=$1',[expired.factorId])).rows[0].state,
    'REVOKED');
});
