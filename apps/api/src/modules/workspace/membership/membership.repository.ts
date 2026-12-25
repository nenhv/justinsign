import type { PoolClient } from 'pg';

export async function insertPersonalWorkspace(tx: PoolClient, workspaceId: string, userId: string, name: string) {
  await tx.query(`
    INSERT INTO iam.workspaces (id,kind,personal_owner_user_id,display_name,state)
    VALUES ($1,'PERSONAL',$2,$3,'ACTIVE')`, [workspaceId, userId, name]);
}

export async function insertOwner(tx: PoolClient, membershipId: string, workspaceId: string, userId: string) {
  await tx.query(`
    INSERT INTO iam.memberships (id,workspace_id,user_id,role,state,activated_at)
    VALUES ($1,$2,$3,'OWNER','ACTIVE',clock_timestamp())`, [membershipId, workspaceId, userId]);
}
