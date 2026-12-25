import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readdir, rmdir, stat, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function secretFixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'trustsign-p01c-'));
  t.after(async () => {
    // Only files created by this isolated test, after its synthetic DB rows are gone.
    for (const name of await readdir(root)) {
      if (/^p01c-[a-f0-9-]{36}-[a-f0-9-]{36}\.bin$/.test(name)) await unlink(join(root, name));
    }
    await rmdir(root);
  });
  if (process.platform === 'win32') {
    const identity = execFileSync('whoami', ['/user', '/fo', 'csv', '/nh'], { encoding: 'utf8' });
    const sid = identity.match(/S-1-[\d-]+/)?.[0];
    assert.ok(sid);
    execFileSync('icacls', [root, '/inheritance:r', '/grant:r', '*' + sid + ':(OI)(CI)F']);
    const acl = execFileSync('icacls', [root], { encoding: 'utf8' });
    assert.ok(acl.includes('(OI)(CI)(F)') && !acl.includes('(I)'));
  } else {
    assert.equal((await stat(root)).mode & 0o077, 0);
  }
  return { root, key: randomBytes(32) };
}
