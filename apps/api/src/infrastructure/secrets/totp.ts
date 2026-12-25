import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { lstat, readFile, readdir, realpath, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { generateSecret, generateURI, verifySync } from 'otplib';

export interface FactorIdentity {
  userId: string;
  factorId: string;
}

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const profile = { period: 30, digits: 6, algorithm: 'sha1' } as const;

function reference({ userId, factorId }: FactorIdentity) {
  if (!uuid.test(userId) || !uuid.test(factorId)) throw new Error('Invalid factor identity');
  return 'p01c-' + userId + '-' + factorId + '.bin';
}

function aad(ref: string) {
  return Buffer.from('TrustSign/TOTP/v1/' + ref);
}

// Single-writer synthetic fixture. Only the harness supplies the private directory and key.
export async function createTotpStore(config: { root: string; key: Buffer }) {
  if (config.key.length !== 32 || !(await lstat(config.root)).isDirectory()) {
    throw new Error('Invalid TOTP fixture');
  }
  const root = await realpath(config.root);
  const key = Buffer.from(config.key);
  const staging = new Set<string>();
  let cursor = '';

  async function checkedPath(identity: FactorIdentity, ref: string) {
    if (ref !== reference(identity)) throw new Error('Invalid factor binding');
    const path = join(root, ref);
    const info = await lstat(path);
    if (!info.isFile() || info.nlink !== 1) throw new Error('Invalid factor file');
    return path;
  }

  async function stage(identity: FactorIdentity) {
    const ref = reference(identity);
    if (staging.has(ref)) throw new Error('Factor already staging');
    const secret = generateSecret({ length: 20 });
    const provisioningUri = generateURI({ ...profile, issuer: 'TrustSign', label: identity.userId, secret });
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(aad(ref));
    const encrypted = Buffer.concat([cipher.update(secret, 'ascii'), cipher.final()]);
    const bytes = Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
    staging.add(ref);
    try {
      await writeFile(join(root, ref), bytes, { flag: 'wx', mode: 0o600, flush: true });
      return { ref, provisioningUri };
    } catch (error) {
      staging.delete(ref);
      throw error;
    }
  }

  async function load(identity: FactorIdentity, ref: string) {
    const bytes = await readFile(await checkedPath(identity, ref));
    if (bytes.length !== 60) throw new Error('Invalid TOTP file');
    const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12), { authTagLength: 16 });
    decipher.setAAD(aad(ref));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const secret = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('ascii');
    return (token: string, epoch: number, afterTimeStep?: number) => {
      const result = verifySync({ ...profile, secret, token, epoch, epochTolerance: 30, afterTimeStep });
      if (result.valid && 'timeStep' in result) return result.timeStep;
    };
  }

  async function candidates() {
    const entries = (await readdir(root)).sort().filter(name => name > cursor && /^p01c-.{36}-.{36}\.bin$/.test(name));
    const batch = entries.slice(0, 32);
    cursor = entries.length > batch.length ? batch[batch.length - 1] : '';
    const result = [];
    for (const ref of batch) {
      const identity = { userId: ref.slice(5, 41), factorId: ref.slice(42, 78) };
      if (staging.has(ref) || !uuid.test(identity.userId) || !uuid.test(identity.factorId) ||
          ref !== reference(identity)) continue;
      const info = await lstat(join(root, ref));
      if (info.isFile() && Date.now() - info.mtimeMs >= 900_000) result.push({ ...identity, ref });
    }
    return result;
  }

  return {
    stage, load, candidates,
    finish(identity: FactorIdentity) { staging.delete(reference(identity)); },
    async remove(identity: FactorIdentity, ref: string) {
      if (!staging.has(ref)) await unlink(await checkedPath(identity, ref));
    },
  };
}

export type TotpStore = Awaited<ReturnType<typeof createTotpStore>>;
