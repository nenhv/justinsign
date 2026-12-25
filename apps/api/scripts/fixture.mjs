import pg from 'pg';

export async function connectFixture() {
  const url = new URL(process.env.P01A_DATABASE_URL ?? '');
  if (url.protocol !== 'postgresql:' || url.hostname !== '127.0.0.1' ||
      url.pathname !== '/trustsign_p01a' || url.search || url.hash) {
    throw new Error('Expected the isolated loopback P01a database');
  }
  const client = new pg.Client({ connectionString: url.href, connectionTimeoutMillis: 3000 });
  await client.connect();
  try {
    const { rows: [row] } = await client.query(`
      SELECT shobj_description(oid,'pg_database') AS marker
      FROM pg_database WHERE datname = current_database()`);
    if (row.marker !== 'TrustSign disposable P01a Compose fixture') {
      throw new Error('P01a database marker missing');
    }
    return client;
  } catch (error) {
    await client.end();
    throw error;
  }
}

export async function lockFixture(client) {
  await client.query("SET LOCAL lock_timeout = '5s'");
  await client.query('SELECT pg_advisory_xact_lock(249201)');
}
