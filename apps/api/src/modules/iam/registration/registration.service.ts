import { randomUUID } from 'node:crypto';
import { admission, AdmissionDenied } from '../admission.ts';
import { createRegistrationHasher } from '../password.ts';
import type { Pool, PoolClient } from 'pg';
import { registrationTransaction } from '../../../infrastructure/database/registration-transaction.ts';
import { appendRegistrationFact } from '../../audit/account/account.service.ts';
import { createPersonalOwner } from '../../workspace/membership/membership.service.ts';
import {
  cancelQueuedEmailVerifications, queueEmailVerification,
} from '../../notifications/email-verification/email-verification.service.ts';
import { codeVerifier, deriveCode, equalDigest, newNonce, nonceHash, proofKeyVersion, proofTtlSeconds } from './email-proof.ts';
import type { PendingAccount, RegistrationInput, VerificationInput } from './registration.types.ts';
import * as repository from './registration.repository.ts';

interface IssuanceKeys {
  derivation: Buffer;
  verifier: Buffer;
}

interface RequestContext {
  ip: string;
  correlationId: string;
}

export class BoundProofExpired extends Error {}
export { AdmissionDenied as RegistrationRateLimited, createRegistrationHasher };

export function createRegistrationService(pool: Pool, keys: IssuanceKeys, clock = Date.now) {
  const admit = admission(keys.verifier, clock);
  const hashPassword = createRegistrationHasher();

  return {
    registerAccount(input: RegistrationInput, context: RequestContext) {
      admit(input.email, context.ip, 'register');
      return registrationTransaction(pool, 'trustsign_app', tx =>
        issueRegistration(tx, input, keys, context.correlationId));
    },
    resendEmailVerification(email: string, context: RequestContext) {
      admit(email, context.ip, 'resend');
      return registrationTransaction(pool, 'trustsign_app', tx =>
        rotateRegistrationProof(tx, email, keys, context.correlationId));
    },
    async verifyEmailProof(input: VerificationInput, context: RequestContext) {
      admit(input.email, context.ip, 'complete');
      // Even unbound requests spend the public quota, never a challenge attempt.
      if (!input.nonce) return false;
      return completeRegistration(pool, { ...input, nonce: input.nonce, correlationId: context.correlationId },
        keys.verifier, hashPassword);
    },
  };
}

export type RegistrationService = ReturnType<typeof createRegistrationService>;

// Both issuance commands return an indistinguishable fresh nonce on the no-op branch.
export async function issueRegistration(
  tx: PoolClient, input: RegistrationInput, keys: IssuanceKeys, correlationId: string,
): Promise<string> {
  const nonce = newNonce();
  const account = await repository.insertPendingAccount(tx, randomUUID(), input.email, input.displayName);
  if (account) await issue(tx, account, input.email, nonce, keys, correlationId);
  return nonce;
}

export async function rotateRegistrationProof(
  tx: PoolClient, email: string, keys: IssuanceKeys, correlationId: string,
): Promise<string> {
  const nonce = newNonce();
  const account = await repository.lockPendingAccount(tx, email);
  if (!account) return nonce;
  const retired = await repository.retireIssuedChallenges(tx, account.id);
  await cancelQueuedEmailVerifications(tx, account.id, retired);
  await issue(tx, account, email, nonce, keys, correlationId);
  return nonce;
}

async function issue(
  tx: PoolClient, account: PendingAccount, email: string,
  nonce: string, keys: IssuanceKeys, correlationId: string,
) {
  const proof = { userId: account.id, challengeId: randomUUID(), email, authVersion: account.auth_version };
  const verifier = codeVerifier(keys.verifier, proof, deriveCode(keys.derivation, proof));
  await repository.insertChallenge(tx, proof, verifier, nonceHash(nonce), proofTtlSeconds, 5, proofKeyVersion);
  await queueEmailVerification(tx, account.id, proof.challengeId);
  await appendRegistrationFact(tx, 'issued', correlationId, account.id, proof.challengeId);
}

interface Completion extends VerificationInput {
  nonce: string;
  correlationId: string;
}

export async function completeRegistration(
  pool: Pool, input: Completion, verifierKey: Buffer, hashPassword: (password: string) => Promise<string>,
): Promise<boolean> {
  const snapshot = await registrationTransaction(pool, 'trustsign_app', tx =>
    checkProof(tx, input, verifierKey, true));
  if (!snapshot) return false;

  // No client/locks held across Argon2. The post-hash transaction rechecks all authority.
  const passwordHash = await hashPassword(input.password);
  return registrationTransaction(pool, 'trustsign_app', async tx => {
    const proof = await checkProof(tx, input, verifierKey, false);
    if (!proof || proof.id !== snapshot.id || proof.userId !== snapshot.userId) return false;
    if (!await repository.consumeChallenge(tx, proof.id)) return false;
    await repository.insertPassword(tx, randomUUID(), proof.userId, passwordHash);
    if (!await repository.activateAccount(tx, proof.userId, input.displayName)) {
      throw new Error('Registration state changed');
    }
    await createPersonalOwner(tx, proof.userId, input.displayName);
    await appendRegistrationFact(tx, 'verified', input.correlationId, proof.userId, proof.id);
    return true;
  });
}

async function checkProof(tx: PoolClient, input: Completion, verifierKey: Buffer, countFailure: boolean) {
  const user = await repository.lockPendingAccount(tx, input.email);
  if (!user) return;
  const challenge = await repository.lockIssuedChallenge(tx, user.id, input.email);
  if (!challenge || challenge.auth_version_at_issue !== user.auth_version ||
      challenge.verifier_key_version !== proofKeyVersion ||
      !equalDigest(challenge.nonce_hash, nonceHash(input.nonce))) return;
  if (challenge.expired) throw new BoundProofExpired();
  if (!challenge.live) return;
  const expected = codeVerifier(verifierKey, {
    userId: user.id, challengeId: challenge.id, email: input.email, authVersion: user.auth_version,
  }, input.code);
  if (equalDigest(challenge.verifier_hmac, expected)) return { id: challenge.id, userId: user.id };
  if (countFailure) {
    await repository.recordWrongCode(tx, challenge.id);
    await appendRegistrationFact(tx, 'rejected', input.correlationId, user.id, challenge.id);
  }
}
