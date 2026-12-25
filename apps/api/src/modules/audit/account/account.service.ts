import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { insertAccountFact } from './account.repository.ts';

const facts = {
  issued: ['VISITOR', 'ANONYMOUS', 'iam.email_verification_requested.v1', 'REQUESTED'],
  verified: ['PREAUTH', 'PREAUTH', 'iam.account_verified.v1', 'SUCCESS'],
  rejected: ['PREAUTH', 'PREAUTH', 'iam.email_verification_failed.v1', 'DENIED'],
} as const;

export async function appendRegistrationFact(
  tx: PoolClient, kind: keyof typeof facts, correlationId: string, userId: string, challengeId: string,
) {
  const [actor, role, event, outcome] = facts[kind];
  await insertAccountFact(tx, {
    id: randomUUID(), actor, role, correlationId, event, resource: 'auth_challenge', resourceId: challengeId, outcome, userId,
  });
}

const loginFacts = {
  denied: ['password_credential', 'DENIED'],
  challenge: ['auth_challenge', 'PENDING'],
  session: ['session', 'SUCCESS'],
} as const;

export async function appendLoginFact(
  tx: PoolClient, kind: keyof typeof loginFacts, correlationId: string, userId: string, resourceId: string,
) {
  const [resource, outcome] = loginFacts[kind];
  await insertAccountFact(tx, {
    id: randomUUID(), actor: 'PREAUTH', role: 'PREAUTH', event: 'loginPassword',
    resource, resourceId, outcome, correlationId, userId,
  });
}

const enrollmentFacts = {
  reauthDenied: ['beginMfaEnrollment', 'password_credential', 'DENIED'],
  started: ['beginMfaEnrollment', 'mfa_credential', 'PENDING'],
  rejected: ['confirmMfaEnrollment', 'mfa_credential', 'DENIED'],
  activated: ['confirmMfaEnrollment', 'mfa_credential', 'SUCCESS'],
} as const;

export async function appendEnrollmentFact(
  tx: PoolClient, kind: keyof typeof enrollmentFacts, correlationId: string, userId: string, resourceId: string,
) {
  const [event, resource, outcome] = enrollmentFacts[kind];
  await insertAccountFact(tx, {
    id: randomUUID(), actor: 'ACCOUNT', role: 'SELF', event, resource, resourceId, outcome, correlationId, userId,
  });
}
