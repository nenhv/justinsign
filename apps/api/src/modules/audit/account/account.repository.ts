import type { PoolClient } from 'pg';

interface AccountFact {
  id: string;
  actor: string;
  role: string;
  correlationId: string;
  event: string;
  resource: 'auth_challenge' | 'session' | 'password_credential' | 'mfa_credential';
  resourceId: string;
  outcome: string;
  userId: string;
}

export async function insertAccountFact(tx: PoolClient, fact: AccountFact) {
  const { id, actor, role, correlationId, event, resourceId, outcome, userId } = fact;
  await tx.query(`
    INSERT INTO ops.audit_events
      (id,actor_kind,actor_role,actor_user_id,correlation_id,event_type,resource_type,resource_id,outcome,
       occurred_at,safe_metadata,scope_kind,scope_ref,account_user_id)
    VALUES ($1,$2,$3,$11,$4,$5,$6,$7,$8,
      clock_timestamp(),'{}','ACCOUNT',$9,$10)`,
  [id, actor, role, correlationId, event, fact.resource, resourceId, outcome, `account:${userId}`, userId, actor === 'ACCOUNT' ? userId : null]);
}
