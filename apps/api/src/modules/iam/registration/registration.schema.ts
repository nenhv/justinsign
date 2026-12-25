import { normalizeEmail } from '../email.ts';
import type { RegistrationInput, VerificationInput } from './registration.types.ts';

export { normalizeEmail };

export function normalizeDisplayName(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.includes('\0')) return;
  const name = value.trim();
  if (!name || [...name].length > 120) return;
  return name;
}

export function registrationNonce(header: string | undefined): string | undefined {
  const matches = (header ?? '').split(';').map(part => part.trim())
    .filter(part => part.split('=', 1)[0].trim() === '__Host-ts-register');
  if (matches.length !== 1) return;
  return /^__Host-ts-register=([A-Za-z0-9_-]{43})$/.exec(matches[0])?.[1];
}

export class InvalidRegistrationInput extends Error {}

// These POST operations define no query parameters. Inspect before parser normalization.
export function validateTarget(url: string) {
  const index = url.indexOf('?');
  if (index !== -1 && index < url.length - 1) throw new InvalidRegistrationInput();
}

function fields(value: unknown, expected: string[]): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== expected.length || !expected.every(key => Object.hasOwn(value, key))) {
    throw new InvalidRegistrationInput();
  }
  return value as Record<string, unknown>;
}

function identity(body: Record<string, unknown>): RegistrationInput {
  const email = normalizeEmail(body.email);
  const displayName = normalizeDisplayName(body.displayName);
  if (!email || !displayName) throw new InvalidRegistrationInput();
  return { email, displayName };
}

export function parseRegistration(value: unknown) {
  return identity(fields(value, ['email', 'displayName']));
}

export function parseResend(value: unknown) {
  const email = normalizeEmail(fields(value, ['email']).email);
  if (!email) throw new InvalidRegistrationInput();
  return email;
}

export function parseVerification(value: unknown, cookie: string | undefined): VerificationInput {
  const body = fields(value, ['email', 'displayName', 'password', 'code']);
  const { password, code } = body;
  if (typeof password !== 'string' || [...password].length < 15 || [...password].length > 128 ||
      typeof code !== 'string' || !/^[0-9]{8}$/.test(code)) throw new InvalidRegistrationInput();
  return { ...identity(body), code, password, nonce: registrationNonce(cookie) };
}
