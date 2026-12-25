import type { PoolClient } from 'pg';

interface Credential {
  id: string;
  password_hash: string;
  credential_version: string;
}

interface Snapshot extends Credential {
  user_id: string;
  auth_version: string;
  factor_id: string | null;
}

export async function credentialSnapshot(tx: PoolClient, email: string) {
  const { rows } = await tx.query<Snapshot>(`
    SELECT c.id,c.user_id,c.password_hash,c.credential_version,u.auth_version,f.id AS factor_id
    FROM iam.users u JOIN iam.password_credentials c ON c.user_id=u.id
    LEFT JOIN iam.mfa_credentials f ON f.user_id=u.id AND f.state='ACTIVE' AND f.kind='TOTP'
    WHERE u.email_normalized=$1 AND u.status='ACTIVE' AND u.email_verified_at IS NOT NULL`, [email]);
  return rows[0];
}

interface Account {
  id: string;
  auth_version: string;
  email_display: string;
  display_name: string;
  eligible: boolean;
}

export async function lockAccounts(tx: PoolClient, userId: string, email: string, previousHash?: string) {
  const { rows: [binding] } = await tx.query<{ id: string; user_id: string }>(`
    SELECT id,user_id FROM iam.auth_challenges
    WHERE purpose='LOGIN_MFA' AND state='ISSUED' AND nonce_hash=$1`, [previousHash]);
  const { rows } = await tx.query<Account>(`
    SELECT id,auth_version,email_display,display_name,
      (email_normalized=$3 AND status='ACTIVE' AND email_verified_at IS NOT NULL) AS eligible
    FROM iam.users WHERE id IN ($1,$2) ORDER BY id FOR UPDATE`, [userId,binding?.user_id,email]);
  return { user: rows.find(row => row.id === userId), previousId: binding?.id };
}

export async function lockCredential(tx: PoolClient, userId: string) {
  const { rows } = await tx.query<Credential>(`
    SELECT id,password_hash,credential_version FROM iam.password_credentials WHERE user_id=$1 FOR UPDATE`, [userId]);
  return rows[0];
}

export async function lockProofs(tx: PoolClient, userId: string, previousId?: string) {
  await tx.query(`
    SELECT id FROM iam.auth_challenges WHERE purpose='LOGIN_MFA' AND state='ISSUED'
      AND (user_id=$1 OR id=$2) ORDER BY id FOR UPDATE`, [userId,previousId]);
  const { rows } = await tx.query<{ id: string }>(`
    SELECT id FROM iam.mfa_credentials WHERE user_id=$1 AND state='ACTIVE' AND kind='TOTP' FOR UPDATE`, [userId]);
  return rows[0]?.id ?? null;
}

// A blocked submission must never extend the original window, even if correct.
export async function recordPasswordResult(tx: PoolClient, id: string, correct: boolean) {
  const result = await tx.query(`
    WITH moment AS (SELECT clock_timestamp() AS stamp),
    budget AS (
      SELECT stamp,coalesce(failure_window_started_at > stamp - interval '15 minutes',false) AS in_window
      FROM iam.password_credentials,moment WHERE id=$1
    )
    UPDATE iam.password_credentials SET
      failed_attempt_count=CASE WHEN $2 THEN 0 WHEN in_window THEN failed_attempt_count+1 ELSE 1 END,
      failure_window_started_at=CASE WHEN $2 THEN NULL WHEN in_window THEN failure_window_started_at ELSE stamp END,
      blocked_until=CASE WHEN NOT $2 AND in_window AND failed_attempt_count=4
        THEN failure_window_started_at + interval '15 minutes' END,
      updated_at=stamp
    FROM budget WHERE id=$1 AND (blocked_until IS NULL OR blocked_until<=stamp)
      AND (NOT in_window OR failed_attempt_count<5)`, [id,correct]);
  return result.rowCount === 1;
}

export async function canIssue(tx: PoolClient, userId: string) {
  const { rows } = await tx.query<{ allowed: boolean }>(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    SELECT count(*) FILTER (WHERE created_at>stamp-interval '15 minutes') < 5
      AND coalesce(sum(attempt_count) FILTER (
        WHERE expires_at>stamp-interval '15 minutes' AND created_at<=stamp),0) < 10 AS allowed
    FROM iam.auth_challenges,moment WHERE user_id=$1 AND purpose='LOGIN_MFA'`, [userId]);
  return rows[0].allowed;
}

export async function retireBindings(
  tx: PoolClient, userId: string, previousId?: string, previousHash?: string,
) {
  await tx.query(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    UPDATE iam.auth_challenges SET state=CASE WHEN expires_at<=stamp THEN 'EXPIRED' ELSE 'REVOKED' END,
      nonce_hash=NULL,updated_at=stamp FROM moment
    WHERE state='ISSUED' AND purpose='LOGIN_MFA'
      AND ((user_id=$1 AND expires_at<=stamp) OR (id=$2 AND nonce_hash=$3))`, [userId,previousId,previousHash]);
}

export async function insertPreauth(
  tx: PoolClient, challengeId: string, userId: string, authVersion: string, nonceHash: string,
) {
  const { rows } = await tx.query<{ expires_at: Date }>(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    INSERT INTO iam.auth_challenges
      (id,user_id,purpose,state,expires_at,attempt_limit,nonce_hash,created_at,updated_at,auth_version_at_issue)
    SELECT $1,$2,'LOGIN_MFA','ISSUED',stamp+interval '5 minutes',5,$3,stamp,stamp,$4 FROM moment
    RETURNING expires_at`, [challengeId,userId,nonceHash,authVersion]);
  return rows[0].expires_at;
}

interface Factor {
  id: string;
  state: 'ACTIVE' | 'PENDING' | 'REVOKED';
  vault_secret_ref: string;
  enrollment_session_id: string | null;
  failed_attempt_count: number;
}

export async function lockFactors(tx: PoolClient, userId: string, factorId?: string) {
  const { rows } = await tx.query<Factor>(`
    SELECT id,state,vault_secret_ref,enrollment_session_id,failed_attempt_count
    FROM iam.mfa_credentials WHERE user_id=$1 AND kind='TOTP'
      AND (state IN ('ACTIVE','PENDING') OR id=$2) ORDER BY id FOR UPDATE`, [userId,factorId]);
  return rows;
}

export async function enrollmentBudget(tx: PoolClient, userId: string) {
  const { rows } = await tx.query<{ allowed: boolean }>(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    SELECT (blocked_until IS NULL OR blocked_until<=stamp) AND
      (SELECT count(*) FROM iam.mfa_credentials WHERE user_id=$1 AND created_at>stamp-interval '15 minutes')<3
      AS allowed FROM iam.password_credentials,moment WHERE user_id=$1`, [userId]);
  return rows[0]?.allowed;
}

export async function insertPendingFactor(
  tx: PoolClient, userId: string, sessionId: string, factorId: string, ref: string,
) {
  const { rows } = await tx.query<{ enrollment_expires_at: Date }>(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    INSERT INTO iam.mfa_credentials
      (id,user_id,kind,state,vault_secret_ref,enrollment_session_id,enrollment_expires_at,created_at,updated_at)
    SELECT $1,$2,'TOTP','PENDING',$3,$4,stamp+interval '10 minutes',stamp,stamp FROM moment
    RETURNING enrollment_expires_at`, [factorId,userId,ref,sessionId]);
  return rows[0].enrollment_expires_at;
}

export async function revokePending(tx: PoolClient, userId: string, factorId: string) {
  const result = await tx.query(`
    UPDATE iam.mfa_credentials SET state='REVOKED',revoked_at=clock_timestamp(),updated_at=clock_timestamp()
    WHERE user_id=$1 AND id=$2 AND state='PENDING'`, [userId,factorId]);
  if (result.rowCount !== 1) throw new Error('Pending factor changed');
}

export async function factorTime(tx: PoolClient, userId: string, factorId: string) {
  const { rows } = await tx.query<{ epoch: number; expired: boolean }>(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    SELECT floor(extract(epoch FROM stamp))::float8 AS epoch,enrollment_expires_at<=stamp AS expired
    FROM iam.mfa_credentials,moment WHERE user_id=$1 AND id=$2 AND state='PENDING'`, [userId,factorId]);
  return rows[0];
}

export async function countInvalidCode(tx: PoolClient, userId: string, factorId: string) {
  const { rows } = await tx.query<{ failed_attempt_count: number }>(`
    UPDATE iam.mfa_credentials SET failed_attempt_count=failed_attempt_count+1,updated_at=clock_timestamp()
    WHERE user_id=$1 AND id=$2 AND state='PENDING' AND failed_attempt_count<5
    RETURNING failed_attempt_count`, [userId,factorId]);
  return rows[0].failed_attempt_count;
}

export async function activateFactor(
  tx: PoolClient, userId: string, sessionId: string, factorId: string, counter: number,
) {
  const result = await tx.query(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    UPDATE iam.mfa_credentials SET state='ACTIVE',verified_at=stamp,last_accepted_counter=$4,
      enrollment_session_id=NULL,enrollment_expires_at=NULL,updated_at=stamp FROM moment
    WHERE user_id=$1 AND id=$2 AND enrollment_session_id=$3 AND state='PENDING'
      AND failed_attempt_count<5 AND enrollment_expires_at>stamp
      AND (last_accepted_counter IS NULL OR last_accepted_counter<$4)`, [userId,factorId,sessionId,counter]);
  return result.rowCount === 1;
}

export async function lockCleanupOwner(tx: PoolClient, userId: string) {
  const result = await tx.query('SELECT id FROM iam.users WHERE id=$1 FOR UPDATE', [userId]);
  return result.rowCount === 1;
}
