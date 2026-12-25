import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { registrationTransaction } from '../../../infrastructure/database/registration-transaction.ts';
import type { SessionPage } from './sessions.schema.ts';
import * as repository from './sessions.repository.ts';

function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function selfUser(user: { id: string; email_display: string; display_name: string }) {
  return { userId: user.id, email: user.email_display, displayName: user.display_name,
    status: 'ACTIVE' as const, emailVerified: true as const };
}

function signature(key: Buffer, hash: string, version: string) {
  return createHmac('sha256', key).update(hash + ':' + version).digest('base64url');
}

async function issueSession(
  tx: PoolClient, userId: string, authVersion: string, csrfKey: Buffer, level: 'PASSWORD' | 'MFA',
) {
  const sessionId = randomUUID();
  const token = randomBytes(32).toString('base64url');
  const hash = tokenHash(token);
  const csrf = signature(csrfKey, hash, authVersion);
  const expiresAt = await repository.insertSession(tx, sessionId, userId, authVersion, hash, level);
  return { sessionId, token, csrf, expiresAt };
}

export function issuePasswordSession(tx: PoolClient, userId: string, version: string, key: Buffer) {
  return issueSession(tx, userId, version, key, 'PASSWORD');
}

export async function rotateAfterEnrollment(tx: PoolClient, userId: string, version: string, key: Buffer) {
  const nextVersion = await repository.advanceEpoch(tx, userId, version);
  return issueSession(tx, userId, nextVersion, key, 'MFA');
}

export interface MutationProof {
  token: string;
  csrf: string;
  header: string;
}

export async function lockSessionOwner(tx: PoolClient, token: string) {
  return repository.lockSubject(tx, tokenHash(token));
}

export async function renewAfterReauth(tx: PoolClient, token: string, userId: string, version: string) {
  const current = await repository.renew(tx, { id: userId, auth_version: version }, tokenHash(token), false);
  return Boolean(current);
}

function matches(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

// Caller holds user and relevant credential/factor locks before locking sessions.
export async function enrollmentSession(
  tx: PoolClient, proof: MutationProof, key: Buffer, userId: string, version: string, rotate: boolean,
) {
  const hash = tokenHash(proof.token);
  await repository.lockEnrollmentSession(tx, userId, hash, rotate);
  const current = await repository.checkEnrollmentSession(tx, userId, hash, version);
  if (!current) return;
  const authorized = matches(proof.csrf, proof.header) && matches(proof.csrf, signature(key, hash, version));
  return { ...current, authorized };
}

export async function requireLiveSession(tx: PoolClient, token: string) {
  const hash = tokenHash(token);
  const subject = await repository.lockSubject(tx, hash);
  if (!subject) return;
  const mfaEnrolled = !!await repository.lockActiveFactor(tx, subject.id);
  const current = await repository.renew(tx, subject, hash, mfaEnrolled);
  if (current) return { subject, current, mfaEnrolled };
}

export function getAccountSessions(pool: Pool, token: string, page: SessionPage) {
  return registrationTransaction(pool, 'trustsign_app', async tx => {
    const live = await requireLiveSession(tx, token);
    if (!live) return;
    const { subject, current, mfaEnrolled } = live;
    const rows = await repository.ownSessions(tx, subject, current, page);
    const last = rows[page.limit - 1];
    const nextCursor = rows.length > page.limit
      ? Buffer.from(last.created + '~' + last.id).toString('base64url') : null;
    return {
      user: selfUser(subject), mfaEnrolled, nextCursor,
      currentSession: { sessionId: current.id, authenticationLevel: current.authentication_level,
        expiresAt: current.expires_at },
      items: rows.slice(0, page.limit).map(row => ({
        sessionId: row.id, lastSeenAt: row.last_seen_at, expiresAt: row.expires_at,
        active: row.active, current: row.id === current.id, deviceLabel: row.device_label,
      })),
    };
  });
}
