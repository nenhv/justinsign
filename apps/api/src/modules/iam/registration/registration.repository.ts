import type { PoolClient } from 'pg';
import type { PendingAccount } from './registration.types.ts';
import type { EmailProof } from './email-proof.ts';

export async function insertPendingAccount(tx: PoolClient, id: string, email: string, displayName: string) {
  const { rows } = await tx.query<PendingAccount>(`
    INSERT INTO iam.users (id,email_display,email_normalized,display_name,status)
    VALUES ($1,$2,$2,$3,'PENDING_EMAIL')
    ON CONFLICT (email_normalized) DO NOTHING
    RETURNING id,auth_version`, [id, email, displayName]);
  return rows[0];
}

export async function lockPendingAccount(tx: PoolClient, email: string) {
  const { rows } = await tx.query<PendingAccount>(`
    SELECT id,auth_version FROM iam.users
    WHERE email_normalized=$1 AND status='PENDING_EMAIL' FOR UPDATE`, [email]);
  return rows[0];
}

export async function retireIssuedChallenges(tx: PoolClient, userId: string) {
  const { rows } = await tx.query<{ id: string }>(`
    UPDATE iam.auth_challenges SET state=CASE WHEN expires_at <= clock_timestamp()
      THEN 'EXPIRED' ELSE 'REVOKED' END, updated_at=clock_timestamp()
    WHERE user_id=$1 AND purpose='EMAIL_VERIFY' AND state='ISSUED' RETURNING id`, [userId]);
  return rows.map(row => row.id);
}

export async function insertChallenge(
  tx: PoolClient, proof: EmailProof, verifier: string, nonceDigest: string, ttl: number, limit: number, keyVersion: string,
) {
  await tx.query(`
    WITH issuance AS (SELECT clock_timestamp() AS stamp)
    INSERT INTO iam.auth_challenges
      (id,user_id,purpose,target_email_normalized,verifier_hmac,state,expires_at,
       attempt_limit,nonce_hash,created_at,updated_at,auth_version_at_issue,
       otp_derivation_key_version,verifier_key_version)
    SELECT $1,$2,'EMAIL_VERIFY',$3,$4,'ISSUED',stamp+($5::int*interval '1 second'),
      $6,$7,stamp,stamp,$8,$9,$9 FROM issuance`,
  [proof.challengeId, proof.userId, proof.email, verifier, ttl, limit, nonceDigest, proof.authVersion, keyVersion]);
}

interface Challenge {
  id: string;
  auth_version_at_issue: string;
  nonce_hash: string;
  verifier_hmac: string;
  verifier_key_version: string;
  live: boolean;
  expired: boolean;
}

export async function lockIssuedChallenge(tx: PoolClient, userId: string, email: string) {
  const { rows } = await tx.query<Challenge>(`
    SELECT id,auth_version_at_issue,nonce_hash,verifier_hmac,verifier_key_version,
      expires_at>clock_timestamp() AND attempt_count<attempt_limit AS live,
      expires_at<=clock_timestamp() AS expired
    FROM iam.auth_challenges
    WHERE user_id=$1 AND purpose='EMAIL_VERIFY' AND target_email_normalized=$2 AND state='ISSUED'
    FOR UPDATE`, [userId, email]);
  return rows[0];
}

export async function recordWrongCode(tx: PoolClient, challengeId: string) {
  await tx.query(`
    UPDATE iam.auth_challenges SET attempt_count=attempt_count+1,updated_at=clock_timestamp(),
      state=CASE WHEN attempt_count+1>=attempt_limit THEN 'REVOKED' ELSE state END
    WHERE id=$1`, [challengeId]);
}

export async function consumeChallenge(tx: PoolClient, challengeId: string) {
  const result = await tx.query(`
    UPDATE iam.auth_challenges SET state='CONSUMED',consumed_at=clock_timestamp(),
      updated_at=clock_timestamp(),verifier_hmac=NULL,nonce_hash=NULL
    WHERE id=$1 AND state='ISSUED' AND expires_at>clock_timestamp()
      AND attempt_count<attempt_limit`, [challengeId]);
  return result.rowCount === 1;
}

export async function insertPassword(tx: PoolClient, id: string, userId: string, passwordHash: string) {
  await tx.query(`
    INSERT INTO iam.password_credentials
      (id,user_id,password_hash,algorithm,changed_at,credential_version)
    VALUES ($1,$2,$3,'argon2id',clock_timestamp(),1)`, [id, userId, passwordHash]);
}

export async function activateAccount(tx: PoolClient, userId: string, displayName: string) {
  const result = await tx.query(`
    UPDATE iam.users SET status='ACTIVE',display_name=$2,
      email_verified_at=clock_timestamp(),updated_at=clock_timestamp()
    WHERE id=$1 AND status='PENDING_EMAIL'`, [userId, displayName]);
  return result.rowCount === 1;
}

export async function lockDispatchAccount(tx: PoolClient, userId: string) {
  const { rows } = await tx.query<{
    email_normalized: string; auth_version: string; status: string;
  }>('SELECT email_normalized,auth_version,status FROM iam.users WHERE id=$1 FOR UPDATE', [userId]);
  return rows[0];
}

export async function lockDispatchChallenge(tx: PoolClient, userId: string, challengeId: string) {
  const { rows } = await tx.query<{
    purpose: string; state: string; target_email_normalized: string; auth_version_at_issue: string;
    otp_derivation_key_version: string; verifier_key_version: string; expires_at: Date; budget: boolean;
  }>(`SELECT purpose,state,target_email_normalized,auth_version_at_issue,otp_derivation_key_version,
      verifier_key_version,expires_at,attempt_count<attempt_limit AS budget
      FROM iam.auth_challenges WHERE id=$1 AND user_id=$2 FOR UPDATE`, [challengeId, userId]);
  return rows[0];
}
