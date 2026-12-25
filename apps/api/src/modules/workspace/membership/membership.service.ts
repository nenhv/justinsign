import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { insertOwner, insertPersonalWorkspace } from './membership.repository.ts';

// Called by IAM inside the account activation transaction.
export async function createPersonalOwner(tx: PoolClient, userId: string, name: string): Promise<void> {
  const workspaceId = randomUUID();
  await insertPersonalWorkspace(tx, workspaceId, userId, name);
  await insertOwner(tx, randomUUID(), workspaceId, userId);
}
