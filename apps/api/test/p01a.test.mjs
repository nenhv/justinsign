import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { connectFixture, lockFixture } from '../scripts/fixture.mjs';

const registry = JSON.parse(await readFile(new URL('../../../docs/system/schema-registry.json', import.meta.url)));

test('P01a catalog, scope constraints, privileges and rollback', async () => {
  const db = await connectFixture();
  const observer = await connectFixture();
  const a = randomUUID();
  const b = randomUUID();
  const challenge = randomUUID();
  const intent = randomUUID();
  const attempt = randomUUID();
  const session = randomUUID();
  const key = id => 'account:' + id;

  async function reject(code, sql, params = []) {
    await db.query('SAVEPOINT negative_case');
    try {
      await assert.rejects(db.query(sql, params), { code });
    } finally {
      await db.query('ROLLBACK TO SAVEPOINT negative_case');
      await db.query('RELEASE SAVEPOINT negative_case');
    }
  }

  const challengeSql = `INSERT INTO iam.auth_challenges
    (id,user_id,purpose,target_email_normalized,verifier_hmac,state,expires_at,attempt_limit,
     nonce_hash,auth_version_at_issue,otp_derivation_key_version,verifier_key_version)
    VALUES ($1,$2,'EMAIL_VERIFY','a@example.test',repeat('a',64),'ISSUED',
            now()+interval '10 minutes',5,$3,1,'fixture','fixture')`;

  const intentSql = `INSERT INTO ops.delivery_intents
    (id,recipient_user_id,target_scope_key,channel,template_key,state,logical_key,next_attempt_at,
     scope_kind,scope_ref,account_user_id,auth_challenge_id)
    VALUES ($1,$2,$3,'EMAIL','EMAIL_VERIFY','QUEUED',concat('email-verify:',$4::uuid),now(),'ACCOUNT',$3,$2,$4)`;
  const attemptSql = `INSERT INTO ops.delivery_attempts
    (id,intent_id,attempt_no,provider,attempt_state,fence,started_at,scope_kind,scope_ref,
     account_user_id,lease_expires_at,provider_account_ref)
    VALUES ($1,$2,$3,'smtp','SENDING',$4,now(),'ACCOUNT',$5,$6,now()+interval '1 minute','fixture')`;
  try {
    await db.query('BEGIN');
    await lockFixture(db);
    const { rows } = await db.query(`SELECT n.nspname||'.'||r.relname AS name,a.attname AS column,
      format_type(a.atttypid,a.atttypmod) AS type, NOT a.attnotnull AS nullable
      FROM pg_class r JOIN pg_namespace n ON n.oid=r.relnamespace
      JOIN pg_attribute a ON a.attrelid=r.oid
      WHERE n.nspname IN ('iam','ops') AND r.relkind='r' AND a.attnum>0 AND NOT a.attisdropped
      ORDER BY name,a.attnum`);
    assert.deepEqual(rows, registry.tables.flatMap(t => t.columns.map(c => ({
      name:t.name,column:c.name,type:c.type.replace('char(64)','character(64)').replace('timestamptz','timestamp with time zone'),nullable:c.nullable,
    }))).sort((x,y) => x.name.localeCompare(y.name)));
    const { rows: keys } = await db.query(`SELECT cardinality(c.conkey) AS width, count(*)::int AS count
      FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace
      WHERE n.nspname IN ('iam','ops') AND c.contype='f' GROUP BY 1 ORDER BY 1`);
    assert.deepEqual(keys, [{width:1,count:12},{width:2,count:2},{width:3,count:1}]);

    await db.query(`INSERT INTO iam.users (id,email_display,email_normalized,display_name,status)
      VALUES ($1,'a@example.test','a@example.test','A','PENDING_EMAIL'),
             ($2,'b@example.test','b@example.test','B','PENDING_EMAIL')`, [a,b]);
    await reject('23505', `INSERT INTO iam.users (id,email_display,email_normalized,display_name,status)
      VALUES ($1,'a@example.test','a@example.test','Duplicate','PENDING_EMAIL')`, [randomUUID()]);
    await db.query(challengeSql,[challenge,a,'a'.repeat(64)]);
    await reject('23505',challengeSql,[randomUUID(),a,'c'.repeat(64)]);
    await reject('23514','UPDATE iam.auth_challenges SET nonce_hash=NULL WHERE id=$1',[challenge]);
    await reject('23514','UPDATE iam.auth_challenges SET attempt_count=attempt_limit WHERE id=$1',[challenge]);
    await reject('23503',intentSql,[randomUUID(),b,key(b),challenge]);
    await db.query(intentSql,[intent,a,key(a),challenge]);
    await reject('23505',intentSql,[randomUUID(),a,key(a),challenge]);
    await reject('23514','UPDATE ops.delivery_intents SET account_user_id=NULL WHERE id=$1',[intent]);
    await reject('23503',attemptSql,[randomUUID(),intent,2,randomUUID(),key(b),b]);
    await db.query(attemptSql,[attempt,intent,1,randomUUID(),key(a),a]);
    await reject('23505',attemptSql,[randomUUID(),intent,2,randomUUID(),key(a),a]);
    await db.query(`INSERT INTO iam.sessions
      (id,user_id,token_hash,auth_version,authentication_level,authenticated_at,expires_at,idle_expires_at,last_seen_at)
      VALUES ($1,$2,repeat('b',64),1,'PASSWORD',now(),now()+interval '1 hour',now()+interval '20 minutes',now())`,[session,a]);
    await reject('23503',`INSERT INTO iam.mfa_credentials
      (id,user_id,kind,vault_secret_ref,state,enrollment_session_id,enrollment_expires_at)
      VALUES ($1,$2,'TOTP','fixture','PENDING',$3,now()+interval '1 minute')`,[randomUUID(),b,session]);
    await reject('23514',`INSERT INTO iam.mfa_credentials (id,user_id,kind,vault_secret_ref,state)
      VALUES ($1,$2,'TOTP','fixture','ACTIVE')`,[randomUUID(),a]);

    const audit = `INSERT INTO ops.audit_events
      (id,actor_kind,actor_role,correlation_id,event_type,resource_type,outcome,occurred_at,
       safe_metadata,scope_kind,scope_ref,account_user_id)
      VALUES ($1,$2,$3,$1,'fixture','user','REQUESTED',now(),'{}','ACCOUNT',$4,$5)`;
    await db.query('SET LOCAL ROLE trustsign_app');
    await db.query(audit,[randomUUID(),'VISITOR','ANONYMOUS',key(a),a]);
    await reject('23514',audit,[randomUUID(),'ACCOUNT','SELF',key(a),a]);
    for (const role of ['trustsign_app','trustsign_worker']) {
      await db.query('RESET ROLE');
      await db.query('SET LOCAL ROLE ' + role);
      await reject('42501','UPDATE ops.audit_events SET reason_code = NULL');
      await reject('42501','DELETE FROM ops.audit_events');
    }
    await reject('42501','UPDATE ops.delivery_intents SET target_scope_key = scope_ref');
  } finally {
    try {
      await db.query('ROLLBACK');
      const {rowCount} = await observer.query('SELECT 1 FROM iam.users WHERE id IN ($1,$2)',[a,b]);
      assert.equal(rowCount,0);
    } finally {
      await Promise.all([db.end(),observer.end()]);
    }
  }
});
