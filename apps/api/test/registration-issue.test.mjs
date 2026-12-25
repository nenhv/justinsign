import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { issueRegistration, rotateRegistrationProof } from '../src/modules/iam/registration/registration.service.ts';
import { nonceHash } from '../src/modules/iam/registration/email-proof.ts';
import { connectFixture, lockFixture } from '../scripts/fixture.mjs';

test('registration issuance, duplicate ACK, rotation and atomic rollback on PostgreSQL', async () => {
  const db = await connectFixture();
  const email = `${randomUUID()}@example.test`;
  const keys = { derivation: Buffer.alloc(32, 17), verifier: Buffer.alloc(32, 19) };
  const correlation = randomUUID();
  try {
    await db.query('BEGIN');
    await lockFixture(db);
    const original = await issueRegistration(db, { email, displayName: 'Synthetic' }, keys, correlation);
    const duplicate = await issueRegistration(db, { email, displayName: 'Other' }, keys, randomUUID());
    assert.notEqual(original, duplicate);
    const { rows: [account] } = await db.query(`
      SELECT u.id,u.display_name,u.status,
        (SELECT count(*)::int FROM iam.password_credentials WHERE user_id=u.id) AS credentials,
        (SELECT count(*)::int FROM iam.workspaces WHERE personal_owner_user_id=u.id) AS workspaces,
        (SELECT count(*)::int FROM iam.sessions WHERE user_id=u.id) AS sessions
      FROM iam.users u WHERE email_normalized=$1`, [email]);
    assert.deepEqual({ ...account, id: undefined }, {
      id: undefined, display_name: 'Synthetic', status: 'PENDING_EMAIL', credentials: 0, workspaces: 0, sessions: 0,
    });
    const rotated = await rotateRegistrationProof(db, email, keys, randomUUID());
    const { rows } = await db.query(`
      SELECT c.state,c.nonce_hash,i.state AS delivery
      FROM iam.auth_challenges c JOIN ops.delivery_intents i ON i.auth_challenge_id=c.id
      WHERE c.user_id=$1 ORDER BY c.created_at`, [account.id]);
    assert.deepEqual(rows, [
      { state: 'REVOKED', nonce_hash: nonceHash(original), delivery: 'CANCELLED' },
      { state: 'ISSUED', nonce_hash: nonceHash(rotated), delivery: 'QUEUED' },
    ]);
    const audit = await db.query('SELECT 1 FROM ops.audit_events WHERE account_user_id=$1', [account.id]);
    assert.equal(audit.rowCount, 2);
    await db.query('ROLLBACK');
    const survivors = await db.query('SELECT 1 FROM iam.users WHERE email_normalized=$1', [email]);
    assert.equal(survivors.rowCount, 0);
    const auditSurvivors = await db.query('SELECT 1 FROM ops.audit_events WHERE correlation_id=$1', [correlation]);
    assert.equal(auditSurvivors.rowCount, 0);
  } finally {
    await db.end();
  }
});
