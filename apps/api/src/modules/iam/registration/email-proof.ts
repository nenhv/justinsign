import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const proofTtlSeconds = 600;
export const proofKeyVersion = 'local-v1';

export interface EmailProof {
  userId: string;
  challengeId: string;
  email: string;
  authVersion: string;
}

function encode(fields: string[]): Buffer {
  return Buffer.concat(fields.flatMap(field => {
    const bytes = Buffer.from(field, 'utf8');
    const length = Buffer.alloc(4);
    length.writeUInt32BE(bytes.length);
    return [length, bytes];
  }));
}

function fields(proof: EmailProof): string[] {
  return ['TrustSign/EmailVerify/v1', proof.userId, proof.challengeId, proof.email, proof.authVersion];
}

export function deriveCode(key: Buffer, proof: EmailProof): string {
  const message = encode(fields(proof));
  for (let counter = 0; counter < 32; counter++) {
    const suffix = Buffer.alloc(4);
    suffix.writeUInt32BE(counter);
    const sample = createHmac('sha256', key).update(message).update(suffix).digest().readUInt32BE();
    if (sample < 4_200_000_000) return String(sample % 100_000_000).padStart(8, '0');
  }
  throw new Error('Email proof generation unavailable');
}

export function codeVerifier(key: Buffer, proof: EmailProof, code: string): string {
  return createHmac('sha256', key).update(encode([...fields(proof), code])).digest('hex');
}

export function newNonce(): string {
  return randomBytes(32).toString('base64url');
}

export function nonceHash(nonce: string): string {
  return createHash('sha256').update(nonce, 'ascii').digest('hex');
}

export function equalDigest(a: string, b: string): boolean {
  return /^[a-f0-9]{64}$/.test(a) && /^[a-f0-9]{64}$/.test(b) &&
    timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}
