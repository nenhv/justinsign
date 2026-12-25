import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { registrationTransaction } from '../../../infrastructure/database/registration-transaction.ts';
import * as repository from './email-verification.repository.ts';
import type { Candidate, Claim } from './email-verification.repository.ts';

export type MailOutcome = 'ACCEPTED' | 'NO_SEND' | 'UNKNOWN';
export type LockDispatchProof = (tx: PoolClient, userId: string, challengeId: string) => Promise<{
  expires: Date;
  message: (() => { email: string; code: string }) | undefined;
} | undefined>;

const maxAttempts = 3;
const accountScope = (userId: string) => `account:${userId}`;
const logicalKey = (challengeId: string) => `email-verify:${challengeId}`;

export async function queueEmailVerification(tx: PoolClient, userId: string, challengeId: string) {
  await repository.insertIntent(tx, randomUUID(), userId, challengeId, accountScope(userId), logicalKey(challengeId));
}

export async function cancelQueuedEmailVerifications(tx: PoolClient, userId: string, challengeIds: string[]) {
  if (challengeIds.length) await repository.cancelQueued(tx, userId, challengeIds);
}

async function lockDelivery(tx: PoolClient, candidate: Candidate, lockProof: LockDispatchProof) {
  const proof = await lockProof(tx, candidate.account_user_id, candidate.auth_challenge_id);
  if (!proof) return;
  const intent = await repository.lockIntent(tx, candidate);
  if (!intent) return;
  const bound = intent.scope_kind === 'ACCOUNT' && intent.recipient_user_id === candidate.account_user_id &&
    intent.scope_ref === accountScope(candidate.account_user_id) && intent.target_scope_key === intent.scope_ref &&
    intent.logical_key === logicalKey(candidate.auth_challenge_id) && intent.channel === 'EMAIL' &&
    intent.template_key === 'EMAIL_VERIFY';
  return { intent, expires: proof.expires, message: bound ? proof.message : undefined };
}

export function claimNotificationDelivery(pool: Pool, lockProof: LockDispatchProof) {
  return registrationTransaction(pool, 'trustsign_worker', async tx => {
    const candidate = await repository.findDue(tx);
    if (!candidate) return;
    const delivery = await lockDelivery(tx, candidate, lockProof);
    if (delivery?.intent.state !== 'QUEUED') return;
    const { intent } = delivery;
    const now = await repository.databaseTime(tx);
    if (!intent.next_attempt_at || intent.next_attempt_at > now) return;
    if (!delivery.message || delivery.expires <= now || intent.attempt_count >= maxAttempts) {
      await repository.setIntent(tx, candidate.id, 'CANCELLED', null, 'PROOF_UNAVAILABLE');
      return;
    }
    const claim = { ...candidate, attempt_id: randomUUID(), fence: randomUUID() };
    await repository.startAttempt(tx, claim, intent.attempt_count + 1, intent.scope_ref);
    return claim;
  });
}

async function lockAttempt(tx: PoolClient, claim: Claim, lockProof: LockDispatchProof) {
  const delivery = await lockDelivery(tx, claim, lockProof);
  if (delivery?.intent.state !== 'SENDING') return;
  const attempt = await repository.lockAttempt(tx, claim);
  if (!attempt) return;
  // Read database time only after the last possible lock wait.
  const now = await repository.databaseTime(tx);
  return {
    live: attempt.lease_expires_at > now,
    count: delivery.intent.attempt_count,
    message: delivery.expires > now ? delivery.message : undefined,
  };
}

export function prepareDispatch(pool: Pool, claim: Claim, lockProof: LockDispatchProof) {
  return registrationTransaction(pool, 'trustsign_worker', async tx => {
    const state = await lockAttempt(tx, claim, lockProof);
    return state?.live ? state.message : undefined;
  });
}

export function reconcileNotificationAttempt(
  pool: Pool, claim: Claim, lockProof: LockDispatchProof, outcome: MailOutcome,
) {
  return registrationTransaction(pool, 'trustsign_worker', async tx => {
    const state = await lockAttempt(tx, claim, lockProof);
    if (!state) return;
    const result = !state.live ? 'UNKNOWN' : outcome === 'NO_SEND' ? 'FAILED' : outcome;
    const reason = result === 'ACCEPTED' ? null : result === 'UNKNOWN' ? 'SMTP_UNCERTAIN' : 'SMTP_NO_SEND';
    if (!await repository.finishAttempt(tx, claim, result, reason)) return;
    const retry = result === 'FAILED' && state.message && state.count < maxAttempts;
    await repository.setIntent(tx, claim.id, retry ? 'QUEUED' : result, retry ? state.count * 30 : null, reason);
  });
}

export async function expireAttempt(pool: Pool, lockProof: LockDispatchProof) {
  const claim = await registrationTransaction(pool, 'trustsign_worker', repository.findExpired);
  if (claim) await reconcileNotificationAttempt(pool, claim, lockProof, 'UNKNOWN');
}
