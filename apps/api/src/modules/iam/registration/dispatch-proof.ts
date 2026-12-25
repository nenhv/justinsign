import type { PoolClient } from 'pg';
import { deriveCode, proofKeyVersion } from './email-proof.ts';
import { lockDispatchAccount, lockDispatchChallenge } from './registration.repository.ts';

// The notification worker receives only this capability, never the key or the IAM repository.
export function createDispatchProof(derivationKey: Buffer) {
  return async function lockDispatchProof(tx: PoolClient, userId: string, challengeId: string) {
    const user = await lockDispatchAccount(tx, userId);
    if (!user) return;
    const proof = await lockDispatchChallenge(tx, userId, challengeId);
    if (!proof) return;
    const email = user.email_normalized;
    const authVersion = user.auth_version;
    const matches = user.status === 'PENDING_EMAIL' && proof.purpose === 'EMAIL_VERIFY' &&
      proof.state === 'ISSUED' && proof.target_email_normalized === email &&
      proof.auth_version_at_issue === authVersion && proof.otp_derivation_key_version === proofKeyVersion &&
      proof.verifier_key_version === proofKeyVersion && proof.budget;
    return {
      expires: proof.expires_at,
      // Derive only after the worker's live fence check has committed.
      message: matches ? () => ({
        email, code: deriveCode(derivationKey, { userId, challengeId, email, authVersion }),
      }) : undefined,
    };
  };
}
