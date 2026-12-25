import type { PoolClient } from 'pg';

export interface Candidate {
  id: string;
  account_user_id: string;
  auth_challenge_id: string;
}

export interface Claim extends Candidate {
  attempt_id: string;
  fence: string;
}

interface LockedIntent {
  state: string;
  attempt_count: number;
  next_attempt_at: Date | null;
  scope_kind: string;
  scope_ref: string;
  target_scope_key: string;
  recipient_user_id: string;
  logical_key: string;
  channel: string;
  template_key: string;
}

export async function insertIntent(
  tx: PoolClient, id: string, userId: string, challengeId: string, scope: string, logicalKey: string,
) {
  await tx.query(`
    INSERT INTO ops.delivery_intents
      (id,recipient_user_id,target_scope_key,channel,template_key,state,logical_key,
       next_attempt_at,scope_kind,scope_ref,account_user_id,auth_challenge_id)
    VALUES ($1,$2,$3,'EMAIL','EMAIL_VERIFY','QUEUED',$4,clock_timestamp(),'ACCOUNT',$3,$2,$5)`,
  [id, userId, scope, logicalKey, challengeId]);
}

export async function cancelQueued(tx: PoolClient, userId: string, challengeIds: string[]) {
  await tx.query(`
    UPDATE ops.delivery_intents SET state='CANCELLED',next_attempt_at=NULL,
      state_version=state_version+1,updated_at=clock_timestamp()
    WHERE account_user_id=$1 AND auth_challenge_id=ANY($2::uuid[]) AND state='QUEUED'`,
  [userId, challengeIds]);
}

// Scans return locators only. Lock the account and challenge before locking any intent.
export async function findDue(tx: PoolClient) {
  const { rows } = await tx.query<Candidate>(`
    SELECT id,account_user_id,auth_challenge_id FROM ops.delivery_intents
    WHERE state='QUEUED' AND next_attempt_at<=clock_timestamp()
    ORDER BY next_attempt_at,id LIMIT 1`);
  return rows[0];
}

export async function findExpired(tx: PoolClient) {
  const { rows } = await tx.query<Claim>(`
    SELECT i.id,i.account_user_id,i.auth_challenge_id,a.id AS attempt_id,a.fence
    FROM ops.delivery_attempts a JOIN ops.delivery_intents i ON i.id=a.intent_id
    WHERE a.attempt_state='SENDING' AND i.state='SENDING' AND a.lease_expires_at<=clock_timestamp()
    ORDER BY a.lease_expires_at,a.id LIMIT 1`);
  return rows[0];
}

export async function lockIntent(tx: PoolClient, candidate: Candidate) {
  const { rows } = await tx.query<LockedIntent>(`
    SELECT state,attempt_count,next_attempt_at,scope_kind,scope_ref,target_scope_key,
           recipient_user_id,logical_key,channel,template_key
    FROM ops.delivery_intents
    WHERE id=$1 AND account_user_id=$2 AND auth_challenge_id=$3 FOR UPDATE`,
  [candidate.id, candidate.account_user_id, candidate.auth_challenge_id]);
  return rows[0];
}

export async function databaseTime(tx: PoolClient) {
  const { rows } = await tx.query<{ now: Date }>('SELECT clock_timestamp() AS now');
  return rows[0].now;
}

export async function startAttempt(tx: PoolClient, claim: Claim, attemptNo: number, scope: string) {
  await tx.query(`UPDATE ops.delivery_intents SET state='SENDING',attempt_count=attempt_count+1,
    next_attempt_at=NULL,updated_at=clock_timestamp(),state_version=state_version+1 WHERE id=$1`, [claim.id]);
  await tx.query(`INSERT INTO ops.delivery_attempts
    (id,intent_id,attempt_no,provider,attempt_state,fence,started_at,scope_kind,scope_ref,
     account_user_id,lease_expires_at,provider_account_ref)
    VALUES ($1,$2,$3,'smtp','SENDING',$4,clock_timestamp(),'ACCOUNT',$5,$6,
      clock_timestamp()+interval '30 seconds','local-mailpit')`,
  [claim.attempt_id, claim.id, attemptNo, claim.fence, scope, claim.account_user_id]);
}

export async function lockAttempt(tx: PoolClient, claim: Claim) {
  const { rows } = await tx.query<{ lease_expires_at: Date }>(`
    SELECT lease_expires_at FROM ops.delivery_attempts
    WHERE id=$1 AND intent_id=$2 AND fence=$3 AND attempt_state='SENDING' FOR UPDATE`,
  [claim.attempt_id, claim.id, claim.fence]);
  return rows[0];
}

export type AttemptResult = 'ACCEPTED' | 'FAILED' | 'UNKNOWN';

export async function finishAttempt(
  tx: PoolClient, claim: Claim, result: AttemptResult, reason: string | null,
) {
  const updated = await tx.query(`UPDATE ops.delivery_attempts
    SET attempt_state=$4,completed_at=clock_timestamp(),error_code=$5
    WHERE id=$1 AND intent_id=$2 AND fence=$3 AND attempt_state='SENDING'`,
  [claim.attempt_id, claim.id, claim.fence, result, reason]);
  return updated.rowCount === 1;
}

export async function setIntent(
  tx: PoolClient, id: string, state: 'CANCELLED' | 'QUEUED' | AttemptResult, delay: number | null, reason: string | null,
) {
  await tx.query(`UPDATE ops.delivery_intents SET state=$2,
    next_attempt_at=clock_timestamp()+$3::int*interval '1 second',last_error_code=$4,
    updated_at=clock_timestamp(),state_version=state_version+1 WHERE id=$1`, [id, state, delay, reason]);
}
