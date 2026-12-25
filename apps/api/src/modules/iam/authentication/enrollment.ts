import { randomBytes, randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { registrationTransaction } from '../../../infrastructure/database/registration-transaction.ts';
import type { FactorIdentity, TotpStore } from '../../../infrastructure/secrets/totp.ts';
import { appendEnrollmentFact } from '../../audit/account/account.service.ts';
import { admission, AdmissionDenied } from '../admission.ts';
import { verifyPassword } from '../password.ts';
import {
  enrollmentSession, lockSessionOwner, renewAfterReauth, rotateAfterEnrollment, selfUser,
} from '../sessions/sessions.service.ts';
import type { MutationProof } from '../sessions/sessions.service.ts';
import * as repository from './authentication.repository.ts';

type Reason = 'unauthenticated' | 'forbidden' | 'conflict' | 'expired' | 'limited';

export class EnrollmentDenied extends Error {
  reason: Reason;
  constructor(reason: Reason) {
    super(reason);
    this.reason = reason;
  }
}

interface Context extends MutationProof {
  ip: string;
  correlationId: string;
}

interface StoredFactor extends FactorIdentity {
  ref: string;
}

async function reconcile(pool: Pool, store: TotpStore, binding: StoredFactor) {
  const { userId, factorId, ref } = binding;
  // An ambiguous commit must settle behind this same subject lock before cleanup.
  const removable = await registrationTransaction(pool, 'trustsign_app', async tx => {
    if (!await repository.lockCleanupOwner(tx, userId)) return false;
    const factors = await repository.lockFactors(tx, userId, factorId);
    if (factors.some(row => row.id !== factorId && row.vault_secret_ref === ref)) return false;
    const factor = factors.find(row => row.id === factorId);
    if (!factor) return true;
    if (factor.vault_secret_ref !== ref || factor.state === 'ACTIVE') return false;
    if (factor.state === 'PENDING') {
      const { expired } = await repository.factorTime(tx, userId, factorId);
      if (!expired) return false;
      await repository.revokePending(tx, userId, factorId);
    }
    return true;
  });
  if (removable) await store.remove(binding, ref);
}

export async function reconcileEnrollmentSeeds(pool: Pool, store: TotpStore) {
  for (const binding of await store.candidates()) await reconcile(pool, store, binding);
}

export function createEnrollmentService(pool: Pool, key: Buffer, store: TotpStore, clock = Date.now) {
  const admit = admission(randomBytes(32), clock);
  function transaction<T>(run: (tx: PoolClient) => Promise<T>) {
    return registrationTransaction(pool, 'trustsign_app', run);
  }

  async function lockContext(tx: PoolClient, ctx: Context, factorId?: string, rotate = false) {
    const user = await lockSessionOwner(tx, ctx.token);
    if (!user) throw new EnrollmentDenied('unauthenticated');
    const credential = await repository.lockCredential(tx, user.id);
    const factors = await repository.lockFactors(tx, user.id, factorId);
    const session = await enrollmentSession(tx, ctx, key, user.id, user.auth_version, rotate);
    if (!session || !credential) throw new EnrollmentDenied('unauthenticated');
    if (!session.authorized) throw new EnrollmentDenied('forbidden');
    if (session.authentication_level !== 'PASSWORD' || factors.some(row => row.state === 'ACTIVE')) {
      throw new EnrollmentDenied('conflict');
    }
    return { user, credential, factors, session };
  }

  async function beginMfaEnrollment(ctx: Context, password: string) {
    admit(ctx.token, ctx.ip, 'enrollment');
    const snapshot = await transaction(async tx => {
      const state = await lockContext(tx, ctx);
      if (!await repository.enrollmentBudget(tx, state.user.id)) throw new AdmissionDenied();
      return state;
    });
    const userId = snapshot.user.id;
    const correct = await verifyPassword(snapshot.credential.password_hash, password);
    const identity = { userId, factorId: randomUUID() };
    const staged = correct ? await store.stage(identity) : undefined;
    let committed = false;
    try {
      const result = await transaction(async tx => {
        const { user, session, credential, factors } = await lockContext(tx, ctx);
        if (user.id !== userId || user.auth_version !== snapshot.user.auth_version ||
            session.id !== snapshot.session.id || credential.id !== snapshot.credential.id ||
            credential.credential_version !== snapshot.credential.credential_version ||
            credential.password_hash !== snapshot.credential.password_hash) throw new EnrollmentDenied('conflict');
        if (!await repository.enrollmentBudget(tx, userId) ||
            !await repository.recordPasswordResult(tx, credential.id, correct)) throw new AdmissionDenied();
        if (!staged) {
          await appendEnrollmentFact(tx, 'reauthDenied', ctx.correlationId, userId, credential.id);
          return;
        }
        if (!await renewAfterReauth(tx, ctx.token, userId, user.auth_version)) {
          throw new EnrollmentDenied('unauthenticated');
        }
        const previous = factors.find(row => row.state === 'PENDING');
        if (previous) await repository.revokePending(tx, userId, previous.id);
        const expiresAt = await repository.insertPendingFactor(tx, userId, session.id, identity.factorId, staged.ref);
        await appendEnrollmentFact(tx, 'started', ctx.correlationId, userId, identity.factorId);
        return { previous, expiresAt };
      });
      if (!result || !staged) throw new EnrollmentDenied('forbidden');
      committed = true;
      if (result.previous) {
        await reconcile(pool, store, { userId, factorId: result.previous.id, ref: result.previous.vault_secret_ref });
      }
      return { factorId: identity.factorId, provisioningUri: staged.provisioningUri, expiresAt: result.expiresAt };
    } finally {
      if (staged) {
        store.finish(identity);
        if (!committed) await reconcile(pool, store, { ...identity, ref: staged.ref });
      }
    }
  }

  async function boundFactor(tx: PoolClient, ctx: Context, factorId: string, rotate: boolean) {
    const { user, session, factors } = await lockContext(tx, ctx, factorId, rotate);
    const factor = factors.find(row => row.id === factorId);
    if (!factor || factor.enrollment_session_id !== session.id) throw new EnrollmentDenied('forbidden');
    if (factor.failed_attempt_count >= 5) throw new AdmissionDenied();
    if (factor.state !== 'PENDING') throw new EnrollmentDenied('conflict');
    const binding = { userId: user.id, factorId, ref: factor.vault_secret_ref };
    return { user, session, binding, time: await repository.factorTime(tx, user.id, factorId) };
  }

  async function confirmMfaEnrollment(ctx: Context, factorId: string, code: string) {
    admit(ctx.token, ctx.ip, 'enrollment');
    const before = await transaction(tx => boundFactor(tx, ctx, factorId, false));
    const { binding } = before;
    let verify: Awaited<ReturnType<TotpStore['load']>> | undefined;
    if (!before.time.expired) {
      try {
        verify = await store.load(binding, binding.ref);
      } catch (error) {
        // Concurrent replacement or exhaustion may have already retired this file.
        await transaction(tx => boundFactor(tx, ctx, factorId, false));
        throw error;
      }
    }
    const result = await transaction(async tx => {
      const { user, session, binding: current, time } = await boundFactor(tx, ctx, factorId, true);
      if (user.id !== binding.userId || current.ref !== binding.ref || session.id !== before.session.id ||
          user.auth_version !== before.user.auth_version) throw new EnrollmentDenied('conflict');
      if (time.expired || !verify) {
        await repository.revokePending(tx, user.id, factorId);
        await appendEnrollmentFact(tx, 'rejected', ctx.correlationId, user.id, factorId);
        return new EnrollmentDenied('expired');
      }
      const counter = verify(code, time.epoch);
      if (counter === undefined) {
        const count = await repository.countInvalidCode(tx, user.id, factorId);
        if (count === 5) await repository.revokePending(tx, user.id, factorId);
        await appendEnrollmentFact(tx, 'rejected', ctx.correlationId, user.id, factorId);
        return new EnrollmentDenied(count === 5 ? 'limited' : 'unauthenticated');
      }
      if (!await repository.activateFactor(tx, user.id, session.id, factorId, counter)) {
        throw new EnrollmentDenied('conflict');
      }
      const rotated = await rotateAfterEnrollment(tx, user.id, user.auth_version, key);
      await appendEnrollmentFact(tx, 'activated', ctx.correlationId, user.id, factorId);
      return { ...rotated, user: selfUser(user) };
    });
    if (result instanceof EnrollmentDenied) {
      if (result.reason === 'limited' || result.reason === 'expired') await reconcile(pool, store, binding);
      throw result;
    }
    return result;
  }

  return { beginMfaEnrollment, confirmMfaEnrollment };
}

export type EnrollmentService = ReturnType<typeof createEnrollmentService>;
