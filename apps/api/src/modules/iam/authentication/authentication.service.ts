import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { registrationTransaction } from '../../../infrastructure/database/registration-transaction.ts';
import { appendLoginFact } from '../../audit/account/account.service.ts';
import { admission } from '../admission.ts';
import { verifyPassword } from '../password.ts';
import { issuePasswordSession, selfUser } from '../sessions/sessions.service.ts';
import type { LoginInput } from './authentication.schema.ts';
import * as repository from './authentication.repository.ts';

function hashBinding(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

export function createAuthenticationService(pool: Pool, csrfKey: Buffer, clock = Date.now) {
  if (csrfKey.length !== 32) throw new Error('Invalid CSRF key');
  const admit = admission(randomBytes(32), clock);

  return async function loginPassword(input: LoginInput, ip: string, correlationId: string) {
    const { email, password, previous } = input;
    admit(email, ip, 'login');
    const snapshot = await registrationTransaction(pool, 'trustsign_app', tx =>
      repository.credentialSnapshot(tx, email));
    const correct = await verifyPassword(snapshot?.password_hash, password);
    if (!snapshot) return;
    const previousHash = previous ? hashBinding(previous) : undefined;
    const userId = snapshot.user_id;

    return registrationTransaction(pool, 'trustsign_app', async tx => {
      const { user, previousId } = await repository.lockAccounts(tx, userId, email, previousHash);
      if (!user?.eligible || user.auth_version !== snapshot.auth_version) return;
      const credential = await repository.lockCredential(tx, userId);
      if (!credential || credential.id !== snapshot.id ||
          credential.credential_version !== snapshot.credential_version ||
          credential.password_hash !== snapshot.password_hash) return;
      const factor = await repository.lockProofs(tx, userId, previousId);
      if (factor !== snapshot.factor_id) return;
      if (!await repository.recordPasswordResult(tx, credential.id, correct)) return;
      if (!correct || (factor && !await repository.canIssue(tx, userId))) {
        await appendLoginFact(tx, 'denied', correlationId, userId, credential.id);
        return;
      }
      await repository.retireBindings(tx, userId, previousId, previousHash);
      if (factor) {
        const challengeId = randomUUID();
        const nonce = randomBytes(32).toString('base64url');
        const expiresAt = await repository.insertPreauth(tx, challengeId, userId, user.auth_version, hashBinding(nonce));
        await appendLoginFact(tx, 'challenge', correlationId, userId, challengeId);
        return { kind: 'challenge' as const, nonce, challengeId, expiresAt };
      }
      const session = await issuePasswordSession(tx, userId, user.auth_version, csrfKey);
      await appendLoginFact(tx, 'session', correlationId, userId, session.sessionId);
      return { kind: 'password' as const, ...session, user: selfUser(user) };
    });
  };
}

export type LoginPassword = ReturnType<typeof createAuthenticationService>;

export { createEnrollmentService, reconcileEnrollmentSeeds, EnrollmentDenied } from './enrollment.ts';
export type { EnrollmentService } from './enrollment.ts';
