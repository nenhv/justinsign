import type { Pool } from 'pg';

export async function assertDatabaseReady(pool: Pool, registrationEnabled: boolean) {
  const foundation = await pool.query("SELECT 1 FROM public.trustsign_migrations WHERE version = '001_s01'");
  if (foundation.rowCount !== 1) throw new Error('S01 migration required');
  if (!registrationEnabled) return;
  const grants = await pool.query(`
    SELECT 1 FROM public.trustsign_migrations WHERE version='002_registration_grants'
      AND has_column_privilege('trustsign_app','ops.delivery_intents','state','UPDATE')
      AND has_column_privilege('trustsign_app','ops.delivery_intents','next_attempt_at','UPDATE')
      AND has_column_privilege('trustsign_app','ops.delivery_intents','state_version','UPDATE')
      AND has_column_privilege('trustsign_app','ops.delivery_intents','updated_at','UPDATE')`);
  if (grants.rowCount !== 1) throw new Error('Registration grants required');
}
