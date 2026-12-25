import type { Pool } from 'pg';
import {
  claimNotificationDelivery, expireAttempt, prepareDispatch, reconcileNotificationAttempt,
  type LockDispatchProof, type MailOutcome,
} from './email-verification.service.ts';

type SendVerification = (email: string, code: string) => Promise<MailOutcome>;

export async function deliverRegistrationMail(
  pool: Pool, lockProof: LockDispatchProof, send: SendVerification,
): Promise<boolean> {
  const claim = await claimNotificationDelivery(pool, lockProof);
  if (!claim) {
    await expireAttempt(pool, lockProof);
    return false;
  }
  const prepare = await prepareDispatch(pool, claim, lockProof);
  let outcome: MailOutcome = 'NO_SEND';
  if (prepare) {
    const { email, code } = prepare();
    try {
      outcome = await send(email, code);
    } catch {
      outcome = 'UNKNOWN';
    }
  }
  await reconcileNotificationAttempt(pool, claim, lockProof, outcome);
  return true;
}

export function startRegistrationPoller(deliver: () => Promise<boolean>, onError: () => void) {
  let inFlight: Promise<unknown> | undefined;
  const timer = setInterval(() => {
    if (inFlight) return;
    inFlight = deliver().catch(onError).finally(() => { inFlight = undefined; });
  }, 1000);
  return async function stop() {
    clearInterval(timer);
    await inFlight;
  };
}
