import type { PoolClient } from 'pg';
import type { SessionPage } from './sessions.schema.ts';

export async function insertSession(
  tx: PoolClient, id: string, userId: string, authVersion: string, tokenHash: string, level: 'PASSWORD' | 'MFA',
) {
  const { rows } = await tx.query<{ expires_at: Date }>(`
    WITH issuance AS (SELECT clock_timestamp() AS stamp)
    INSERT INTO iam.sessions (id,user_id,auth_version,token_hash,authentication_level,mfa_at,authenticated_at,
      last_seen_at,created_at,updated_at,expires_at,idle_expires_at)
    SELECT $1,$2,$3,$4,$5,CASE WHEN $5='MFA' THEN stamp END,stamp,stamp,stamp,stamp,stamp+interval '24 hours',stamp+interval '30 minutes'
    FROM issuance RETURNING expires_at`, [id,userId,authVersion,tokenHash,level]);
  return rows[0].expires_at;
}

interface Subject {
  id: string;
  email_display: string;
  display_name: string;
  auth_version: string;
}

export async function lockSubject(tx: PoolClient, hash: string) {
  const { rows } = await tx.query<Subject>(`
    SELECT u.id,u.email_display,u.display_name,u.auth_version FROM iam.users u
    JOIN iam.sessions s ON s.user_id=u.id
    WHERE s.token_hash=$1 AND u.status='ACTIVE' AND u.email_verified_at IS NOT NULL
    FOR UPDATE OF u`, [hash]);
  return rows[0];
}

export async function lockActiveFactor(tx: PoolClient, userId: string) {
  const { rows } = await tx.query<{ id: string }>(`
    SELECT id FROM iam.mfa_credentials WHERE user_id=$1 AND kind='TOTP' AND state='ACTIVE'
    FOR UPDATE`, [userId]);
  return rows[0]?.id ?? null;
}

interface LiveSession {
  id: string;
  authentication_level: 'PASSWORD' | 'MFA';
  expires_at: Date;
  checked_at: string;
}

export async function renew(tx: PoolClient, subject: Pick<Subject, 'id' | 'auth_version'>, hash: string, enrolled: boolean) {
  await tx.query('SELECT id FROM iam.sessions WHERE user_id=$1 AND token_hash=$2 FOR UPDATE', [subject.id,hash]);
  const { rows } = await tx.query<LiveSession>(`
    WITH check_time AS (SELECT clock_timestamp() AS stamp)
    UPDATE iam.sessions SET last_seen_at=greatest(last_seen_at,stamp),
      idle_expires_at=least(expires_at,stamp+interval '30 minutes'),updated_at=stamp
    FROM check_time
    WHERE user_id=$1 AND token_hash=$2 AND auth_version=$3 AND revoked_at IS NULL
      AND expires_at>stamp AND idle_expires_at>stamp AND (authentication_level='MFA')=$4
    RETURNING id,authentication_level,expires_at,stamp::text AS checked_at`,
  [subject.id,hash,subject.auth_version,enrolled]);
  return rows[0];
}

interface PageRow {
  id: string;
  created: string;
  device_label: string | null;
  expires_at: Date;
  last_seen_at: Date;
  active: boolean;
}

export async function ownSessions(tx: PoolClient, subject: Subject, current: LiveSession, page: SessionPage) {
  const { rows } = await tx.query<PageRow>(`
    SELECT id,device_label,last_seen_at,expires_at,
      to_char(created_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS created,
      (revoked_at IS NULL AND auth_version=$2 AND expires_at>$3 AND idle_expires_at>$3
       AND authentication_level=$4) AS active
    FROM iam.sessions WHERE user_id=$1
      AND ($5::timestamptz IS NULL OR created_at<$5 OR (created_at=$5 AND id>$6))
    ORDER BY created_at DESC,id ASC LIMIT $7`,
  [subject.id,subject.auth_version,current.checked_at,current.authentication_level,page.created,page.id,page.limit + 1]);
  return rows;
}

export async function lockEnrollmentSession(tx: PoolClient, userId: string, hash: string, rotate: boolean) {
  await tx.query(`SELECT id FROM iam.sessions WHERE user_id=$1 AND (token_hash=$2 OR ($3 AND revoked_at IS NULL))
    ORDER BY id FOR UPDATE`, [userId,hash,rotate]);
}

export async function checkEnrollmentSession(tx: PoolClient, userId: string, hash: string, version: string) {
  const { rows } = await tx.query<{ id: string; authentication_level: 'PASSWORD' | 'MFA' }>(`
    WITH moment AS (SELECT clock_timestamp() AS stamp)
    SELECT id,authentication_level FROM iam.sessions,moment WHERE user_id=$1 AND token_hash=$2 AND auth_version=$3
      AND revoked_at IS NULL AND expires_at>stamp AND idle_expires_at>stamp`, [userId,hash,version]);
  return rows[0];
}

export async function advanceEpoch(tx: PoolClient, userId: string, version: string) {
  const { rows } = await tx.query<{ auth_version: string }>(`
    UPDATE iam.users SET auth_version=auth_version+1,updated_at=clock_timestamp()
    WHERE id=$1 AND auth_version=$2 AND status='ACTIVE' RETURNING auth_version`, [userId,version]);
  if (!rows.length) throw new Error('Account changed during rotation');
  await tx.query(`UPDATE iam.sessions SET revoked_at=clock_timestamp(),updated_at=clock_timestamp()
    WHERE user_id=$1 AND revoked_at IS NULL`, [userId]);
  return rows[0].auth_version;
}
