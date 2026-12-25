import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { connectFixture, lockFixture } from './fixture.mjs';

const direction = process.argv[2];
if (!['up', 'down'].includes(direction)) throw new Error('Expected up or down');

const migrations = await Promise.all(['001_s01', '002_registration_grants'].map(async version => {
  const sql = (await readFile(new URL(`../migrations/${version}.sql`, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
  return { version, sql, checksum: createHash('sha256').update(sql).digest('hex') };
}));
const tables = [
  'ops.delivery_attempts', 'ops.delivery_intents', 'ops.audit_events',
  'iam.mfa_credentials', 'iam.memberships', 'iam.workspaces', 'iam.sessions',
  'iam.password_credentials', 'iam.auth_challenges', 'iam.users',
];
const client = await connectFixture();
try {
  await client.query('BEGIN');
  await lockFixture(client);
  await client.query(`CREATE TABLE IF NOT EXISTS public.trustsign_migrations (
    version text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const { rows } = await client.query('SELECT version, checksum FROM public.trustsign_migrations ORDER BY version');
  if (rows.some((row, index) => row.version !== migrations[index]?.version || row.checksum !== migrations[index]?.checksum)) {
    throw new Error('Unexpected migration ledger or checksum');
  }
  if (direction === 'up') {
    for (const migration of migrations.slice(rows.length)) {
      await client.query(migration.sql);
      await client.query('INSERT INTO public.trustsign_migrations(version, checksum) VALUES ($1,$2)',
        [migration.version, migration.checksum]);
    }
  }
  if (direction === 'down') {
    if (rows.length === 0) throw new Error('Rollback requires applied migration');
    await client.query('LOCK TABLE ' + tables.join(', ') + ' IN ACCESS EXCLUSIVE MODE');
    for (const table of tables) {
      const { rowCount } = await client.query(`SELECT 1 FROM ${table} LIMIT 1`);
      if (rowCount) throw new Error('Rollback refused: fixture tables must be empty');
    }
    for (const table of tables) await client.query('DROP TABLE ' + table);
    await client.query('DROP SCHEMA iam, ops');
    await client.query('DELETE FROM public.trustsign_migrations WHERE version = ANY($1::text[])',
      [migrations.map(migration => migration.version)]);
  }
  await client.query('COMMIT');
  console.log(`S01 migration ${direction} complete`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Migration failed:', error.code ?? error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
