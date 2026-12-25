import argon2 from 'argon2';
import { randomBytes } from 'node:crypto';

// Registration, dummy work and credential checks share one process-wide budget.
let running = 0;
async function bounded<T>(work: () => Promise<T>) {
  if (running >= 2) throw new Error('Password hashing capacity reached');
  running++;
  try {
    return await work();
  } finally {
    running--;
  }
}

export function createRegistrationHasher() {
  return (password: string) => bounded(() =>
    argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 }));
}

// A random, unusable PHC verifier with the same work parameters as registration.
const dummy = '$argon2id$v=19$m=19456,t=2,p=1$' + randomBytes(16).toString('base64').replace(/=+$/, '') +
  '$' + randomBytes(32).toString('base64').replace(/=+$/, '');

export function verifyPassword(hash: string | undefined, password: string) {
  return bounded(() => argon2.verify(hash ?? dummy, password));
}
