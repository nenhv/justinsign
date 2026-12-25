import type { Pool, PoolClient } from 'pg';

export async function registrationTransaction<T>(
  pool: Pool, role: 'trustsign_app' | 'trustsign_worker', run: (tx: PoolClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const tx = await pool.connect();
    let broken = false;
    let committing = false;
    try {
      await tx.query('BEGIN');
      await tx.query("SET LOCAL lock_timeout = '3s'");
      await tx.query(role === 'trustsign_app' ? 'SET LOCAL ROLE trustsign_app' : 'SET LOCAL ROLE trustsign_worker');
      const result = await run(tx);
      committing = true;
      await tx.query('COMMIT');
      return result;
    } catch (error) {
      try { await tx.query('ROLLBACK'); } catch { broken = true; }
      const code = (error as { code?: string }).code;
      if (attempt || broken || committing || (code !== '40001' && code !== '40P01')) throw error;
    } finally {
      tx.release(broken);
    }
  }
}
